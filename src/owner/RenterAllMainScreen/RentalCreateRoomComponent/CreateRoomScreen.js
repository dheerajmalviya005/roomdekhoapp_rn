import React, { useMemo, useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  StyleSheet,
  Platform,
  StatusBar,
  Dimensions,
  ActivityIndicator,
  Modal,
} from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { launchImageLibrary } from "react-native-image-picker";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useTheme } from "../../../Constant/theme";
import { PermissionsAndroid } from "react-native";
import {
  getSuggestions,
  createRoom,
  uploadFile,
} from "../../../services/userService";
import AsyncStorage from "@react-native-async-storage/async-storage";

const INR_FMT = (n) =>
  n === null || n === undefined || n === ""
    ? ""
    : String(n).replace(/\D/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, ",");

const fromINR = (s) => Number(String(s || "0").replace(/,/g, "") || 0);

const toISO = (d) => {
  if (!(d instanceof Date)) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const FURNISHED = ["UNFURNISHED", "SEMI_FURNISHED", "FULLY_FURNISHED"];
const LIV_PREFS = ["INDEPENDENT", "OWNER_LIVING"];
const TENANT_PREFS = ["FAMILY", "BOYS", "GIRLS", "EMPLOYED"];
const BEDROOM_OPTIONS = [
  "1BHK",
  "2BHK",
  "3BHK",
  "4BHK",
  "5BHK",
  "1RK",
  "2RK",
  "3RK",
  "4RK",
  "5RK",
];

const DEFAULT_FORM = {
  title: "",
  description: "",
  rent: "",
  deposit: "",
  availability_from: toISO(new Date()),
  bedrooms: "0",
  sqft_area: "0",
  furnished_type: "UNFURNISHED",
  floor: "0",
  living_preference: "INDEPENDENT",
  tenant_preferences: [],
  images: [],
  videos: [], // 👈 videos bhi form me store
  amenities: [],
  rules: [],
  location_address: "",
  location_lat: "",
  location_long: "",
  area: "",
  city: "Indore",
};

// Google Photos ke cloud-only URI ko detect karne ke liye
const isGooglePhotosUri = (uri) => {
  if (!uri || typeof uri !== "string") return false;

  // Google Photos ka common prefix
  return uri.startsWith("content://com.google.android.apps.photos.content");
};

async function ensureMediaPermission() {
  if (Platform.OS !== "android") return true;

  try {
    if (Platform.Version >= 33) {
      const result = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
        PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO, // 🔥 important
      ]);

      const ok =
        result[PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES] ===
          PermissionsAndroid.RESULTS.GRANTED &&
        result[PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO] ===
          PermissionsAndroid.RESULTS.GRANTED;

      return ok;
    } else {
      const status = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE
      );
      return status === PermissionsAndroid.RESULTS.GRANTED;
    }
  } catch (e) {
    console.log("Permission request error:", e);
    return false;
  }
}

const SCREEN_W = Dimensions.get("window").width;
const H_PADDING = scale(16) * 2;
const GAP = scale(8);
const COLS = 3;
const TILE_W = (SCREEN_W - H_PADDING - GAP * (COLS - 1)) / COLS;

export default function CreateRoomScreen({ navigation }) {
  const { theme: T, themeName } = useTheme();

  const [form, setForm] = useState(DEFAULT_FORM);
  const [amenityInput, setAmenityInput] = useState("");
  const [ruleInput, setRuleInput] = useState("");
  const [showDate, setShowDate] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [uploads, setUploads] = useState([]);
  const MAX_VIDEO_BYTES = 20 * 1024 * 1024;
  // STEP FLOW
  const [step, setStep] = useState(1); // 1 = details, 2 = media
  const [roomId, setRoomId] = useState(null);
  const [savingStep1, setSavingStep1] = useState(false);

  // 🔔 Global Alert Modal state
  const [alertModal, setAlertModal] = useState({
    visible: false,
    title: "",
    message: "",
    variant: "error", // 'error' | 'warning' | 'success'
    onConfirm: null,
  });

  const showAlert = ({
    title,
    message,
    variant = "error",
    onConfirm = null,
  }) => {
    setAlertModal({
      visible: true,
      title: title || "",
      message: message || "",
      variant,
      onConfirm,
    });
  };

  const pushUpload = (u) => setUploads((prev) => [...prev, u]);
  const patchUpload = (id, patch) =>
    setUploads((prev) => prev.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const removeUpload = (id) =>
    setUploads((prev) => prev.filter((x) => x.id !== id));

  const base64UrlDecode = (str) => {
    try {
      const base64 = str.replace(/-/g, "+").replace(/_/g, "/");
      const json = decodeURIComponent(
        atob(base64)
          .split("")
          .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
          .join("")
      );
      return JSON.parse(json);
    } catch {
      return null;
    }
  };

  const isJwtExpired = (token, skewSec = 30) => {
    if (!token) return true;
    const parts = token.split(".");
    if (parts.length < 2) return true;
    const payload = base64UrlDecode(parts[1]);
    if (!payload?.exp) return true;
    const now = Math.floor(Date.now() / 1000);
    return payload.exp <= now + skewSec;
  };

  const canSubmit = useMemo(() => {
    const f = form || DEFAULT_FORM;
    return (
      f.title.trim() &&
      f.area.trim() &&
      f.location_address.trim() &&
      !!f.availability_from &&
      !!String(f.bedrooms || "").trim() &&
      Number(f.sqft_area) >= 0
    );
  }, [form]);

  const update = (patch) => setForm((p) => ({ ...p, ...patch }));

  const normalizeBedrooms = (val) => {
    const s = String(val || "").toUpperCase().trim();
    if (/^\d+$/.test(s)) return `${s}BHK`;
    if (/^[1-5](BHK|RK)$/.test(s)) return s;
    return "";
  };

  const buildRoomPayloadInline = (form) => {
    const bedrooms = normalizeBedrooms(form.bedrooms);
    if (!bedrooms) {
      throw new Error("Bedrooms must be like 1RK/1BHK/2BHK…");
    }

    const rent = fromINR(form.rent);
    const deposit = Math.round(fromINR(form.deposit) || 0);
    const sqft_area = Number(form.sqft_area) || 0;
    const floor = Number(form.floor) || 0;

    const location_lat =
      form.location_lat !== undefined &&
      form.location_lat !== null &&
      form.location_lat !== ""
        ? Number(form.location_lat)
        : 22.7196;
    const location_long =
      form.location_long !== undefined &&
      form.location_long !== null &&
      form.location_long !== ""
        ? Number(form.location_long)
        : 75.8577;

    const images = [];
    const videos = [];

    return {
      title: (form.title || "").trim(),
      description: (form.description || "").trim(),
      rent,
      deposit,
      availability_from: form.availability_from || toISO(new Date()),
      bedrooms,
      sqft_area,
      furnished_type: form.furnished_type || "UNFURNISHED",
      floor,
      living_preference: ["INDEPENDENT", "OWNER_LIVING"].includes(
        form.living_preference
      )
        ? form.living_preference
        : "INDEPENDENT",

      tenant_preferences:
        Array.isArray(form.tenant_preferences) &&
        form.tenant_preferences.length
          ? form.tenant_preferences
          : ["FAMILY"],
      amenities: form.amenities || [],
      rules: form.rules || [],
      location_address: (form.location_address || "").trim() || "Address not set",
      location_lat,
      location_long,
      area: (form.area || "").trim() || "Unknown Area",
      city: (form.city || "Indore").trim(),
      images,
      videos,
    };
  };

  const toggleTenant = (tag) => {
    const set = new Set(form.tenant_preferences);
    if (set.has(tag)) set.delete(tag);
    else set.add(tag);
    update({ tenant_preferences: Array.from(set) });
  };

  const addAmenity = () => {
    const val = amenityInput.trim();
    if (!val) return;
    update({ amenities: [...form.amenities, val] });
    setAmenityInput("");
  };

  const addRule = () => {
    const val = ruleInput.trim();
    if (!val) return;
    update({ rules: [...form.rules, val] });
    setRuleInput("");
  };

  const onAreaChange = async (text) => {
    update({ area: text });

    if (text.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    try {
      const res = await getSuggestions(text);
      console.log("📍 Suggestion response:", res);

      if (res?.suggestions?.length > 0) {
        setSuggestions(res.suggestions);
        setShowSuggestions(true);
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    } catch (error) {
      console.log("Suggestion fetch error:", error);
    }
  };

  const handleStep1Submit = async () => {
    if (!canSubmit) {
      showAlert({
        title: "Missing info",
        message: "Please fill all required fields before continuing.",
        variant: "warning",
      });
      return;
    }

    setSavingStep1(true);
    try {
      let accessToken = await AsyncStorage.getItem("access_token");
      if (!accessToken) accessToken = await AsyncStorage.getItem("token");
      accessToken = String(accessToken || "").replace(/^Bearer\s+/i, "").trim();

      if (!accessToken || isJwtExpired(accessToken)) {
        await AsyncStorage.multiRemove([
          "access_token",
          "token",
          "refresh_token",
          "token_type",
        ]);
        showAlert({
          title: "Session expired",
          message: "Please sign in again.",
          variant: "warning",
          onConfirm: () => navigation?.navigate?.("LoginAuthentication"),
        });
        return;
      }

      const payload = buildRoomPayloadInline(form);
      const data = await createRoom(payload, accessToken);

      const newRoomId =
        data?.id || data?.room_id || data?.room?.id || data?.roomId;
      if (!newRoomId) {
        console.log("⚠️ createRoom response missing room id:", data);
      } else {
        setRoomId(newRoomId);
      }

      showAlert({
        title: "Step 1 saved",
        message: "Now add photos & videos for this room.",
        variant: "success",
      });
      setStep(2);
    } catch (e) {
      const raw = e?.data ?? e;
      console.log("❌ CreateRoom (step1) failed RAW:", JSON.stringify(raw, null, 2));
      const detail = raw?.detail ?? raw?.message ?? "Unknown error";
      const msg = Array.isArray(detail)
        ? detail
            .map((x) =>
              typeof x === "string"
                ? `• ${x}`
                : `• ${x?.loc?.join?.(".") || ""}: ${
                    x?.msg || JSON.stringify(x)
                  }`
            )
            .join("\n")
        : typeof detail === "object"
        ? Object.entries(detail)
            .map(([k, v]) =>
              `• ${k}: ${Array.isArray(v) ? v.join(", ") : String(v)}`
            )
            .join("\n")
        : String(detail);

      showAlert({
        title: "Validation error",
        message: msg,
        variant: "error",
      });
    } finally {
      setSavingStep1(false);
    }
  };

  const addMedia = async () => {
    if (!roomId) {
      showAlert({
        title: "Room not saved",
        message: "Please complete Step 1 first so we can link media to this room.",
        variant: "warning",
      });
      return;
    }

    try {
      const ok = await ensureMediaPermission();
      if (!ok) {
        showAlert({
          title: "Permission needed",
          message: "Please allow Photos/Videos permission.",
          variant: "warning",
        });
        return;
      }

      const res = await launchImageLibrary({
        mediaType: "mixed",
        selectionLimit: 10,
        includeBase64: false,
      });
      if (res.didCancel) return;

      const picked = (res.assets || []).filter((a) => a?.uri);
      console.log("📸 Raw picked assets:", picked);

      // 🔍 1) Google Photos se aaye hue assets ko detect karo
      const localAssets = picked.filter((a) => !isGooglePhotosUri(a.uri));
      const removedCount = picked.length - localAssets.length;

      if (!localAssets.length) {
        // Saare hi Google Photos ke the → user ko clear message
        showAlert({
          title: "Use phone gallery photos",
          message:
            "Ye photos Google Photos se aa rahe hain. Kripya pehle image/video ko apne phone me download/save karein (Gallery/Photos), phir waha se select karein.",
          variant: "warning",
        });
        return;
      }

      if (removedCount > 0) {
        // Kuch Google Photos wale remove kiye gaye, kuch local bache
        showAlert({
          title: "Some media skipped",
          message:
            "Kuch photos/videos Google Photos cloud se the, unhe skip kar diya gaya. Sirf phone me saved media hi upload hoga.",
          variant: "warning",
        });
      }

      // 🔥 Size validation yahi karte hain — sirf localAssets pe
      for (const asset of localAssets) {
        const isVideo = (asset.type || "").startsWith("video");
        if (isVideo && asset.fileSize && asset.fileSize > MAX_VIDEO_BYTES) {
          showAlert({
            title: "Video too large",
            message:
              "Please select a smaller video (max 20 MB) or compress it before upload.",
            variant: "warning",
          });
          return; // ek bhi bada hai to pura process cancel
        }
      }

      const normalized = localAssets.map((a) => ({
        uri: a.uri,
        type: a.type || "",
        fileName: a.fileName || `media_${Date.now()}`,
        fileSize: a.fileSize,
      }));

      if (!normalized.length) {
        showAlert({
          title: "No media",
          message: "Could not read selected files.",
          variant: "warning",
        });
        return;
      }

      for (const asset of normalized) {
        const isVideo = (asset.type || "").startsWith("video");
        const kind = isVideo ? "video" : "image";

        const id = `${Date.now()}_${Math.random().toString(36).slice(2)}`;

        pushUpload({
          id,
          uri: asset.uri,
          kind,
          progress: 0,
          status: "uploading",
        });

        uploadFile({
          kind,
          file: asset,
          roomId,
          onProgress: (p) => patchUpload(id, { progress: p }),
        })
          .then((item) => {
            console.log("📸/🎬 uploadFile item:", item);

            const finalUrl =
              item?.url ||
              item?.image_url ||
              item?.video_url ||
              item?.file ||
              item?.location ||
              item?.path ||
              "";

            if (!finalUrl) {
              console.log("⚠️ Upload returned no usable URL:", item);
              patchUpload(id, {
                status: "error",
                errorMsg: "No URL returned from server",
              });
              showAlert({
                title: "Upload error",
                message: "Upload succeeded but server returned no media URL.",
                variant: "warning",
              });
              return;
            }

            if (kind === "image") {
              const remote = {
                uri: String(finalUrl),
                type: "image/jpeg",
              };

              setForm((p) => ({
                ...p,
                images: [...(p.images || []), remote],
              }));
            } else if (kind === "video") {
              const remote = {
                uri: String(finalUrl),
                type: "video/mp4",
              };

              setForm((p) => ({
                ...p,
                videos: [...(p.videos || []), remote],
              }));
            }

            patchUpload(id, { status: "done", progress: 100 });
            setTimeout(() => removeUpload(id), 500);
          })
          .catch((err) => {
            console.log("Upload error FULL:", err);
            patchUpload(id, {
              status: "error",
              errorMsg: String(err?.message || "Upload failed"),
            });
            showAlert({
              title: "Upload failed",
              message:
                err?.message === "Network Error"
                  ? "Server ne upload ke beech me connection band kar diya. Video size ya server limit check karein."
                  : String(err?.message || "Unable to upload file."),
              variant: "error",
            });
          });
      }
    } catch (e) {
      showAlert({
        title: "Media Picker Error",
        message: String(e.message || e),
        variant: "error",
      });
    }
  };

  const removeMedia = (idx) => {
    update({ images: form.images.filter((_, i) => i !== idx) });
  };

  const removeVideo = (idx) => {
    update({ videos: (form.videos || []).filter((_, i) => i !== idx) });
  };

  const onSubmit = async () => {
    if (step !== 2) return;

    if (!roomId) {
      showAlert({
        title: "Room not saved",
        message: "Please go back and complete Step 1 again (room id missing).",
        variant: "warning",
      });
      return;
    }

    const totalMedia =
      (form.images?.length || 0) + (form.videos?.length || 0);

    if (totalMedia < 5) {
      showAlert({
        title: "Add media",
        message: "Please upload at least 5 images or videos before publishing.",
        variant: "warning",
      });
      return;
    }

    showAlert({
      title: "Room published",
      message: "Your room has been created successfully.",
      variant: "success",
      onConfirm: () => navigation?.goBack?.(),
    });
  };

  const headerPublishDisabled = step !== 2 || !canSubmit;
  const totalMedia = (form.images?.length || 0) + (form.videos?.length || 0);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: T.background }}>
      <StatusBar
        barStyle={themeName === "dark" ? "light-content" : "dark-content"}
        backgroundColor={T.background}
      />
      <View style={[s.header, { backgroundColor: T.background }]}>
        <TouchableOpacity
          style={[s.iconBtn, { backgroundColor: T.accent }]}
          onPress={() => navigation?.goBack?.()}
        >
          <MaterialCommunityIcons
            name="arrow-left"
            size={moderateScale(20)}
            color={T.onPrimary}
          />
        </TouchableOpacity>

        <Text style={[s.headerTitle, { color: T.onBackground }]}>
          {step === 1 ? "Create Room" : "Add Media"}
        </Text>

        <TouchableOpacity
          disabled={headerPublishDisabled}
          onPress={onSubmit}
          style={[
            s.saveBtn,
            {
              backgroundColor: headerPublishDisabled ? T.disabled : T.primary,
            },
          ]}
        >
          <Text
            style={[
              s.saveTxt,
              {
                color: headerPublishDisabled ? T.onBackground : T.onPrimary,
              },
            ]}
          >
            Publish
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: verticalScale(40) }}
        showsVerticalScrollIndicator={false}
      >
        {step === 1 ? (
          <>
            {/* ---------------- STEP 1: DETAILS ---------------- */}
            <Section title="Basic Info" T={T}>
              <Field
                T={T}
                label="Title*"
                value={form.title}
                onChangeText={(t) => update({ title: t })}
                placeholder="e.g. City View Residency"
              />
              <Field
                T={T}
                label="Description"
                value={form.description}
                onChangeText={(t) => update({ description: t })}
                placeholder="Short description"
                multiline
              />
            </Section>

            <Section title="Pricing" T={T} cols>
              <Field
                style={{ flex: 1, marginRight: scale(8) }}
                T={T}
                label="Rent / month*"
                value={INR_FMT(form.rent)}
                onChangeText={(t) => update({ rent: t })}
                keyboardType="numeric"
                placeholder="₹"
              />
              <Field
                T={T}
                label="Deposit"
                value={INR_FMT(form.deposit)}
                onChangeText={(t) => update({ deposit: t })}
                keyboardType="numeric"
                placeholder="₹"
              />
            </Section>

            <Section title="Availability & Specs" T={T}>
              <View style={s.row}>
                <View style={{ flex: 1, marginRight: scale(8) }}>
                  <Label T={T} text="Available from*" />
                  <TouchableOpacity
                    onPress={() => setShowDate(true)}
                    style={[
                      s.inputBox,
                      { backgroundColor: T.surface, borderColor: T.border },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name="calendar"
                      size={moderateScale(18)}
                      color={T.muted}
                    />
                    <Text
                      style={{
                        marginLeft: scale(8),
                        color: T.onBackground,
                        fontWeight: "700",
                      }}
                    >
                      {form.availability_from}
                    </Text>
                  </TouchableOpacity>
                </View>

                <DropdownSelect
                  T={T}
                  style={{ flex: 1 }}
                  label="Bedrooms"
                  value={form.bedrooms}
                  options={BEDROOM_OPTIONS}
                  onSelect={(v) => update({ bedrooms: String(v).toUpperCase() })}
                />
              </View>

              <View style={s.row}>
                <Field
                  T={T}
                  style={{ flex: 1, marginRight: scale(8) }}
                  label="Sqft Area"
                  value={String(form.sqft_area)}
                  onChangeText={(t) =>
                    update({ sqft_area: t.replace(/\D/g, "") })
                  }
                  keyboardType="numeric"
                  placeholder="0"
                />
                <Field
                  T={T}
                  style={{ flex: 1 }}
                  label="Floor"
                  value={String(form.floor)}
                  onChangeText={(t) =>
                    update({ floor: t.replace(/\D/g, "") })
                  }
                  keyboardType="numeric"
                  placeholder="0"
                />
              </View>

              <View style={[s.row, { gap: scale(8) }]}>
                <DropdownSelect
                  T={T}
                  label="Furnished Type"
                  value={form.furnished_type}
                  options={FURNISHED}
                  onSelect={(v) => update({ furnished_type: v })}
                />
                <DropdownSelect
                  T={T}
                  label="Living Preference"
                  value={form.living_preference}
                  options={LIV_PREFS}
                  onSelect={(v) => update({ living_preference: v })}
                />
              </View>

              <Label T={T} text="Tenant Preferences" />
              <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                {TENANT_PREFS.map((tp) => {
                  const active = form.tenant_preferences.includes(tp);
                  return (
                    <TouchableOpacity
                      key={tp}
                      onPress={() => toggleTenant(tp)}
                      style={[
                        s.chip,
                        {
                          backgroundColor: active ? T.primary : T.chipBg,
                          borderColor: active ? T.primary : T.border,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          color: active ? T.onPrimary : T.chipText,
                          fontWeight: "800",
                        }}
                      >
                        {tp.replace(/_/g, " ")}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </Section>

            <Section title="Location" T={T}>
              <View style={{ position: "relative" }}>
                <Field
                  T={T}
                  label="Area*"
                  value={form.area}
                  onChangeText={onAreaChange}
                  placeholder="e.g. Downtown"
                />

                {showSuggestions && suggestions.length > 0 && (
                  <View
                    style={{
                      position: "absolute",
                      top: verticalScale(70),
                      left: 0,
                      right: 0,
                      backgroundColor: T.surface,
                      borderWidth: 1,
                      borderColor: T.border,
                      borderRadius: scale(10),
                      zIndex: 999,
                      elevation: 8,
                      maxHeight: verticalScale(150),
                    }}
                  >
                    <ScrollView keyboardShouldPersistTaps="handled">
                      {suggestions.map((item, idx) => (
                        <TouchableOpacity
                          key={idx}
                          onPress={() => {
                            update({ area: item.description });
                            setShowSuggestions(false);
                          }}
                          style={{
                            paddingVertical: verticalScale(10),
                            paddingHorizontal: scale(12),
                            borderBottomWidth:
                              idx === suggestions.length - 1 ? 0 : 1,
                            borderColor: T.border,
                          }}
                        >
                          <Text
                            style={{
                              color: T.onBackground,
                              fontWeight: "600",
                            }}
                          >
                            {item.description}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                )}
              </View>
              <Field
                T={T}
                label="Full Address*"
                value={form.location_address}
                onChangeText={(t) => update({ location_address: t })}
                placeholder="House / Street / Landmark"
              />
            </Section>

            <Section title="Amenities & Rules" T={T}>
              <ChipInput
                T={T}
                label="Add Amenity"
                value={amenityInput}
                onChangeText={setAmenityInput}
                onAdd={addAmenity}
                items={form.amenities}
                onRemove={(i) =>
                  update({
                    amenities: form.amenities.filter((_, idx) => idx !== i),
                  })
                }
              />
              <ChipInput
                T={T}
                label="Add Rule"
                value={ruleInput}
                onChangeText={setRuleInput}
                onAdd={addRule}
                items={form.rules}
                onRemove={(i) =>
                  update({
                    rules: form.rules.filter((_, idx) => idx !== i),
                  })
                }
              />
            </Section>

            {/* STEP 1 BOTTOM BUTTON */}
            <View
              style={{
                paddingHorizontal: scale(16),
                marginTop: verticalScale(16),
              }}
            >
              <TouchableOpacity
                disabled={!canSubmit || savingStep1}
                onPress={handleStep1Submit}
                style={[
                  s.nextBtn,
                  {
                    backgroundColor:
                      !canSubmit || savingStep1 ? T.disabled : T.primary,
                  },
                ]}
              >
                {savingStep1 ? (
                  <ActivityIndicator color={T.onPrimary} />
                ) : (
                  <Text
                    style={{
                      color: T.onPrimary,
                      fontWeight: "800",
                      fontSize: 14,
                    }}
                  >
                    Save & Continue
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <>
            {/* ---------------- STEP 2: MEDIA ---------------- */}
            <Section
              title={`Media (min 5) — ${totalMedia} selected`}
              T={T}
            >
              <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                {uploads.map((u) => (
                  <View
                    key={u.id}
                    style={[
                      s.mediaTile,
                      { borderColor: T.border, backgroundColor: T.surface },
                    ]}
                  >
                    <Image
                      source={{ uri: u.uri }}
                      style={s.mediaThumb}
                      resizeMode="cover"
                    />
                    {u.kind === "video" && (
                      <View style={s.playBadge}>
                        <MaterialCommunityIcons
                          name="play"
                          size={moderateScale(16)}
                          color="#fff"
                        />
                      </View>
                    )}
                    <View
                      style={{
                        position: "absolute",
                        left: 0,
                        right: 0,
                        bottom: 0,
                        padding: 6,
                        backgroundColor: "rgba(0,0,0,0.45)",
                      }}
                    >
                      {u.status === "uploading" ? (
                        <View
                          style={{
                            flexDirection: "row",
                            alignItems: "center",
                            gap: 6,
                          }}
                        >
                          <ActivityIndicator size="small" />
                          <Text
                            style={{
                              color: "#fff",
                              fontWeight: "800",
                            }}
                          >{`Uploading… ${u.progress}%`}</Text>
                        </View>
                      ) : u.status === "error" ? (
                        <Text
                          style={{ color: "#fff", fontWeight: "800" }}
                        >
                          Failed. Tap + retry
                        </Text>
                      ) : null}
                      <View
                        style={{
                          height: 4,
                          backgroundColor: "rgba(255,255,255,0.3)",
                          borderRadius: 2,
                          marginTop: 4,
                        }}
                      >
                        <View
                          style={{
                            height: 4,
                            width: `${u.progress}%`,
                            backgroundColor: "#fff",
                            borderRadius: 2,
                          }}
                        />
                      </View>
                    </View>
                  </View>
                ))}

                {form.images.map((m, idx) => {
                  const uri =
                    typeof m === "string"
                      ? m
                      : typeof m?.uri === "string"
                      ? m.uri
                      : "";

                  if (!uri) {
                    console.log(
                      "⚠️ Skipping invalid image entry at index",
                      idx,
                      m
                    );
                    return null;
                  }

                  return (
                    <View
                      key={`${uri}-${idx}`}
                      style={[
                        s.mediaTile,
                        { borderColor: T.border, backgroundColor: T.surface },
                      ]}
                    >
                      <Image
                        source={{ uri: String(uri) }}
                        style={s.mediaThumb}
                        resizeMode="cover"
                      />

                      <TouchableOpacity
                        style={s.removeBtn}
                        onPress={() => removeMedia(idx)}
                      >
                        <MaterialCommunityIcons
                          name="close"
                          size={moderateScale(14)}
                          color="#fff"
                        />
                      </TouchableOpacity>
                    </View>
                  );
                })}

                {(form.videos || []).map((m, idx) => {
                  const uri =
                    typeof m === "string"
                      ? m
                      : typeof m?.uri === "string"
                      ? m.uri
                      : "";

                  if (!uri) {
                    console.log(
                      "⚠️ Skipping invalid video entry at index",
                      idx,
                      m
                    );
                    return null;
                  }

                  return (
                    <View
                      key={`video-${uri}-${idx}`}
                      style={[
                        s.mediaTile,
                        { borderColor: T.border, backgroundColor: T.surface },
                      ]}
                    >
                      <Image
                        source={{ uri: String(uri) }}
                        style={s.mediaThumb}
                        resizeMode="cover"
                      />
                      <View style={s.playBadge}>
                        <MaterialCommunityIcons
                          name="play"
                          size={moderateScale(16)}
                          color="#fff"
                        />
                      </View>

                      <TouchableOpacity
                        style={s.removeBtn}
                        onPress={() => removeVideo(idx)}
                      >
                        <MaterialCommunityIcons
                          name="close"
                          size={moderateScale(14)}
                          color="#fff"
                        />
                      </TouchableOpacity>
                    </View>
                  );
                })}

                <TouchableOpacity
                  onPress={addMedia}
                  style={[
                    s.addTile,
                    { borderColor: T.border, backgroundColor: T.surface },
                  ]}
                >
                  <MaterialCommunityIcons
                    name="plus"
                    size={moderateScale(22)}
                    color={T.onBackground}
                  />
                  <Text
                    style={{
                      color: T.muted,
                      marginTop: verticalScale(4),
                      fontWeight: "700",
                    }}
                  >
                    Add
                  </Text>
                </TouchableOpacity>
              </View>

              <Text
                style={{
                  color: totalMedia < 5 ? T.error : T.muted,
                  marginTop: verticalScale(6),
                }}
              >
                {totalMedia < 5
                  ? "Please upload at least 5 images or videos."
                  : "You can add more if you like."}
              </Text>
            </Section>
          </>
        )}
      </ScrollView>

      {showDate && (
        <DateTimePicker
          value={
            form.availability_from
              ? new Date(form.availability_from)
              : new Date()
          }
          mode="date"
          display={Platform.OS === "ios" ? "inline" : "default"}
          onChange={(_, d) => {
            setShowDate(false);
            if (d) update({ availability_from: toISO(d) });
          }}
          minimumDate={new Date(2000, 0, 1)}
          maximumDate={new Date(2100, 11, 31)}
        />
      )}

      {/* 🔔 Global Alert Modal (same style as RenterHome) */}
      <AlertModal
        visible={alertModal.visible}
        title={alertModal.title}
        message={alertModal.message}
        variant={alertModal.variant}
        T={T}
        onClose={() => {
          setAlertModal((prev) => {
            const cb = prev.onConfirm;
            if (typeof cb === "function") {
              try {
                cb();
              } catch (e) {
                console.log("Alert onConfirm error:", e);
              }
            }
            return { ...prev, visible: false, onConfirm: null };
          });
        }}
      />
    </SafeAreaView>
  );
}

/* ---------- Reusable Alert Modal ---------- */
function AlertModal({ visible, title, message, onClose, T, variant = "error" }) {
  const iconName =
    variant === "success"
      ? "check-circle-outline"
      : variant === "warning"
      ? "alert-circle-outline"
      : "alert-octagon-outline";

  const iconColor =
    variant === "success"
      ? T.success
      : variant === "warning"
      ? T.warning
      : T.error;

  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={onClose}>
      <View style={modalStyles.backdrop}>
        <View
          style={[
            modalStyles.card,
            { backgroundColor: T.elevated, borderColor: T.border },
          ]}
        >
          <MaterialCommunityIcons
            name={iconName}
            size={moderateScale(40)}
            color={iconColor}
          />
          <Text style={[modalStyles.title, { color: T.onBackground }]}>
            {title || "Something went wrong"}
          </Text>
          <Text style={[modalStyles.message, { color: T.muted }]}>
            {message ||
              "Something went wrong. Please check your connection and try again."}
          </Text>

          <View style={modalStyles.actions}>
            <TouchableOpacity
              style={[modalStyles.btnPrimary, { backgroundColor: T.primary }]}
              onPress={onClose}
            >
              <Text
                style={[modalStyles.btnPrimaryTxt, { color: T.onPrimary }]}
              >
                OK
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

/* ---------- Small Components ---------- */
function Section({ title, T, children, cols }) {
  return (
    <View style={{ paddingHorizontal: scale(16), marginTop: verticalScale(12) }}>
      <Text
        style={{
          color: T.onBackground,
          fontWeight: "800",
          fontSize: moderateScale(14),
        }}
      >
        {title}
      </Text>
      <View
        style={{
          marginTop: verticalScale(8),
          flexDirection: cols ? "row" : "column",
        }}
      >
        {children}
      </View>
    </View>
  );
}

function Label({ T, text }) {
  return (
    <Text
      style={{
        color: T.muted,
        fontWeight: "700",
        marginBottom: verticalScale(6),
      }}
    >
      {text}
    </Text>
  );
}

function Field({ T, label, style, multiline, ...rest }) {
  return (
    <View style={[{ marginBottom: verticalScale(10), flex: 1 }, style]}>
      <Label T={T} text={label} />
      <View
        style={[
          s.inputBox,
          {
            backgroundColor: T.surface,
            borderColor: T.border,
            height: multiline ? verticalScale(90) : verticalScale(44),
          },
        ]}
      >
        <TextInput
          {...rest}
          style={[s.input, { color: T.onBackground }]}
          placeholderTextColor={T.muted}
          multiline={!!multiline}
          textAlignVertical={multiline ? "top" : "center"}
        />
      </View>
    </View>
  );
}

function ChipInput({ T, label, value, onChangeText, onAdd, items, onRemove }) {
  return (
    <View style={{ marginBottom: verticalScale(10) }}>
      <Label T={T} text={label} />
      <View style={{ flexDirection: "row" }}>
        <View style={{ flex: 1 }}>
          <View
            style={[
              s.inputBox,
              { backgroundColor: T.surface, borderColor: T.border },
            ]}
          >
            <TextInput
              value={value}
              onChangeText={onChangeText}
              placeholder="Type & add"
              placeholderTextColor={T.muted}
              style={[s.input, { color: T.onBackground }]}
            />
          </View>
        </View>
        <TouchableOpacity
          onPress={onAdd}
          style={[s.addBtn, { backgroundColor: T.primary }]}
        >
          <Text style={{ color: T.onPrimary, fontWeight: "800" }}>Add</Text>
        </TouchableOpacity>
      </View>

      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          marginTop: verticalScale(8),
        }}
      >
        {items.map((x, i) => (
          <View
            key={`${x}-${i}`}
            style={[
              s.smallChip,
              { backgroundColor: T.surface, borderColor: T.border },
            ]}
          >
            <Text style={{ color: T.onBackground, fontWeight: "700" }}>
              {x}
            </Text>
            <TouchableOpacity onPress={() => onRemove(i)} style={s.smallChipX}>
              <MaterialCommunityIcons
                name="close"
                size={moderateScale(12)}
                color={T.muted}
              />
            </TouchableOpacity>
          </View>
        ))}
      </View>
    </View>
  );
}

function DropdownSelect({ T, label, value, options = [], onSelect, style }) {
  const [open, setOpen] = useState(false);

  return (
    <View
      style={[{ flex: 1, position: "relative", marginBottom: 10 }, style]}
    >
      <Text
        style={{
          color: T.muted,
          fontWeight: "700",
          marginBottom: verticalScale(6),
        }}
      >
        {label}
      </Text>

      <TouchableOpacity
        onPress={() => setOpen((v) => !v)}
        activeOpacity={0.8}
        style={[
          s.inputBox,
          {
            backgroundColor: T.surface,
            borderColor: T.border,
            height: verticalScale(44),
          },
        ]}
      >
        <Text style={{ flex: 1, color: T.onBackground, fontWeight: "700" }}>
          {value?.replace?.(/_/g, " ") || "Select"}
        </Text>
        <MaterialCommunityIcons
          name={open ? "chevron-up" : "chevron-down"}
          size={moderateScale(18)}
          color={T.muted}
        />
      </TouchableOpacity>

      {open ? (
        <View
          style={[
            {
              position: "absolute",
              left: 0,
              right: 0,
              top: verticalScale(70),
              borderWidth: 1,
              borderRadius: scale(10),
              overflow: "hidden",
              zIndex: 30,
              elevation: 6,
            },
            { backgroundColor: T.elevated, borderColor: T.border },
          ]}
        >
          {options.map((opt) => {
            const active = value === opt;
            return (
              <TouchableOpacity
                key={opt}
                onPress={() => {
                  onSelect?.(opt);
                  setOpen(false);
                }}
                style={{
                  paddingVertical: verticalScale(10),
                  paddingHorizontal: scale(12),
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Text
                  style={{
                    color: active
                      ? T.primary || T.onBackground
                      : T.onBackground,
                    fontWeight: active ? "800" : "600",
                  }}
                >
                  {opt.replace(/_/g, " ")}
                </Text>
                {active ? (
                  <MaterialCommunityIcons
                    name="check"
                    size={moderateScale(16)}
                    color={T.primary || T.onBackground}
                  />
                ) : null}
              </TouchableOpacity>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

/* ---------- Styles ---------- */
const s = StyleSheet.create({
  header: {
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(10),
    flexDirection: "row",
    alignItems: "center",
  },
  iconBtn: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(10),
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: moderateScale(16),
    fontWeight: "800",
  },
  saveBtn: {
    paddingHorizontal: scale(12),
    height: verticalScale(36),
    borderRadius: scale(10),
    alignItems: "center",
    justifyContent: "center",
  },
  saveTxt: { fontWeight: "800" },

  row: { flexDirection: "row", alignItems: "center" },

  inputBox: {
    borderWidth: 1,
    borderRadius: scale(12),
    paddingHorizontal: scale(10),
    minHeight: verticalScale(44),
    flexDirection: "row",
    alignItems: "center",
  },
  input: {
    flex: 1,
    fontSize: moderateScale(13),
    paddingVertical: 0,
  },

  chip: {
    borderWidth: 1,
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(8),
    borderRadius: scale(20),
    marginRight: scale(8),
    marginBottom: verticalScale(8),
  },

  addBtn: {
    marginLeft: scale(8),
    paddingHorizontal: scale(14),
    borderRadius: scale(10),
    alignItems: "center",
    justifyContent: "center",
  },

  smallChip: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(6),
    borderRadius: scale(16),
    marginRight: scale(8),
    marginBottom: verticalScale(8),
  },
  smallChipX: { marginLeft: scale(6) },

  mediaTile: {
    width: (scale(400) - scale(0) * 0 - scale(5) * 3) / 4,
    height: verticalScale(70),
    borderRadius: scale(10),
    overflow: "hidden",
    borderWidth: 1,
    marginRight: scale(8),
    marginBottom: verticalScale(8),
  },
  mediaThumb: { width: "100%", height: "100%" },
  playBadge: {
    position: "absolute",
    left: 4,
    top: 4,
    width: scale(22),
    height: scale(22),
    borderRadius: scale(11),
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
  removeBtn: {
    position: "absolute",
    right: 4,
    top: 4,
    width: scale(20),
    height: scale(20),
    borderRadius: scale(10),
    backgroundColor: "rgba(0,0,0,0.6)",
    alignItems: "center",
    justifyContent: "center",
  },

  addTile: {
    width: (scale(400) - scale(0) * 0 - scale(5) * 3) / 4,
    height: verticalScale(70),
    borderRadius: scale(10),
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  nextBtn: {
    height: verticalScale(44),
    borderRadius: scale(12),
    alignItems: "center",
    justifyContent: "center",
  },
});

const modalStyles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: scale(20),
  },
  card: {
    width: "100%",
    borderRadius: scale(16),
    borderWidth: 1,
    paddingVertical: verticalScale(18),
    paddingHorizontal: scale(16),
    alignItems: "center",
  },
  title: {
    fontSize: moderateScale(18),
    fontWeight: "800",
    marginTop: verticalScale(10),
  },
  message: {
    fontSize: moderateScale(13),
    textAlign: "center",
    marginTop: verticalScale(6),
  },
  actions: {
    flexDirection: "row",
    marginTop: verticalScale(16),
    width: "100%",
    justifyContent: "center",
  },
  btnPrimary: {
    flex: 0.7,
    height: verticalScale(36),
    borderRadius: scale(10),
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: scale(6),
  },
  btnPrimaryTxt: {
    fontSize: moderateScale(13),
    fontWeight: "800",
    marginLeft: scale(6),
  },
});
