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
    Alert,
    Platform,
    StatusBar,
    Dimensions
} from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { launchImageLibrary } from "react-native-image-picker";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useTheme } from "../../../Constant/theme";
import { PermissionsAndroid } from "react-native";
import { getSuggestions, createRoom } from "../../../services/userService";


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

const FURNISHED = ["UNFURNISHED", "SEMI_FURNISHED", "FURNISHED"];
const LIV_PREFS = ["INDEPENDENT", "SHARED", "FAMILY", "BACHELORS"];
const TENANT_PREFS = ["FAMILY", "BACHELORS", "STUDENTS", "WORKING_PROFESSIONALS"];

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
  amenities: [],
  rules: [],
  location_address: "",
  location_lat: "",
  location_long: "",
  area: "",
};

async function ensureMediaPermission() {
    if (Platform.OS !== "android") return true;

    try {
        const perm =
            Platform.Version >= 33
                ? PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
                : PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE;

        const status = await PermissionsAndroid.request(perm);
        return status === PermissionsAndroid.RESULTS.GRANTED;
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

   const canSubmit = useMemo(() => {
  const f = form || DEFAULT_FORM;
  const imgCount = Array.isArray(f.images) ? f.images.length : 0;
  return (
    f.title.trim() &&
    f.area.trim() &&
    f.location_address.trim() &&
    !!f.availability_from &&
    Number(f.bedrooms) >= 0 &&
    Number(f.sqft_area) >= 0 &&
    imgCount >= 5
  );
}, [form]);


    const update = (patch) => setForm((p) => ({ ...p, ...patch }));

    const addMedia = async () => {
        try {
            const ok = await ensureMediaPermission();
            if (!ok) {
                Alert.alert("Permission needed", "Please allow Photos permission.");
                return;
            }

            const res = await launchImageLibrary({
                mediaType: "photo",
                selectionLimit: 10,
                includeBase64: false,
            });
            if (res.didCancel) return;

            const picked = (res.assets || [])
                .filter(a => a?.uri)
                .map(a => ({
                    uri: a.uri,
                    type: a.type || "image/jpeg",
                    fileName: a.fileName || `image_${Date.now()}.jpg`,
                }));

            if (!picked.length) {
                Alert.alert("No media", "Could not read selected images.");
                return;
            }

            update({ images: [...form.images, ...picked].slice(0, 50) });
        } catch (e) {
            Alert.alert("Media Picker Error", String(e.message || e));
        }
    };

    const removeMedia = (idx) => {
        update({ images: form.images.filter((_, i) => i !== idx) });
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

    const onSubmit = async () => {
        if (!canSubmit) {
            Alert.alert(
                "Missing info",
                "Please fill required fields and upload at least 5 images/videos."
            );
            return;
        }

        const toHttp = (u) => {
            if (!u) return "https://placehold.co/800x600/png";
            const s = String(u);
            if (s.startsWith("file://") || s.startsWith("/data/")) {
                return "https://placehold.co/800x600/png";
            }
            return s;
        };

        const VALID_LIVING = new Set(["INDEPENDENT", "SHARED"]);
        const livingPref = VALID_LIVING.has(form.living_preference)
            ? form.living_preference
            : "INDEPENDENT"; 

        const VALID_TENANTS = new Set([
            "FAMILY",
            "BACHELORS",
            "STUDENTS",
            "WORKING_PROFESSIONALS",
        ]);
        const tenantPrefs = (form.tenant_preferences || []).filter((t) =>
            VALID_TENANTS.has(t)
        );
        if (tenantPrefs.length === 0) tenantPrefs.push("FAMILY");

        const payload = {
            title: (form.title || "").trim(),
            description: (form.description || "").trim(),
            rent: Number(fromINR(form.rent)) || 0,
            deposit: Number(fromINR(form.deposit)) || 0,
            availability_from: form.availability_from || toISO(new Date()),
            bedrooms: Number(form.bedrooms) || 0,
            sqft_area: Number(form.sqft_area) || 0,
            furnished_type: form.furnished_type || "UNFURNISHED",
            floor: Number(form.floor) || 0,
            living_preference: livingPref,
            tenant_preferences: tenantPrefs,
            images: (form.images || []).map((m) => toHttp(m.uri || m)),
            amenities: form.amenities || [],
            rules: form.rules || [],
            location_address: (form.location_address || "").trim() || "Address not set",
            location_lat: form.location_lat ? Number(form.location_lat) : 23.2599,
            location_long: form.location_long ? Number(form.location_long) : 77.4126,
            area: (form.area || "").trim() || "Unknown Area",
        };

        try {
            const data = await createRoom(payload);
            console.log("✅ CreateRoom success:", data);
            Alert.alert("Created!", "Room created successfully.");
            navigation?.goBack?.();
        } catch (e) {
            const raw = e?.response?.data;
            console.log("❌ CreateRoom failed RAW:", JSON.stringify(raw, null, 2));

            const detail = raw?.detail ?? raw ?? e?.message;

            const msg = Array.isArray(detail)
                ? detail
                    .map((x) => {
                        if (typeof x === "string") return `• ${x}`;
                        const loc = x?.loc
                            ? String(x.loc).replace(/[,]/g, ".")
                            : (x?.field || "");
                        const m = x?.msg || x?.message || JSON.stringify(x);
                        return loc ? `• ${loc}: ${m}` : `• ${m}`;
                    })
                    .join("\n")
                : typeof detail === "object" && detail
                    ? Object.entries(detail)
                        .map(([k, v]) => `• ${k}: ${Array.isArray(v) ? v.join(", ") : String(v)}`)
                        .join("\n")
                    : String(detail || "Unknown error");

            Alert.alert("Validation error", msg);
        }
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
                    <MaterialCommunityIcons name="arrow-left" size={moderateScale(20)} color={T.onPrimary} />
                </TouchableOpacity>

                <Text style={[s.headerTitle, { color: T.onBackground }]}>Create Room</Text>

                <TouchableOpacity
                    disabled={!canSubmit}
                    onPress={onSubmit}
                    style={[
                        s.saveBtn,
                        { backgroundColor: canSubmit ? T.primary : T.disabled },
                    ]}
                >
                    <Text style={[s.saveTxt, { color: canSubmit ? T.onPrimary : T.onBackground }]}>
                        Publish
                    </Text>
                </TouchableOpacity>
            </View>

            <ScrollView
                contentContainerStyle={{ paddingBottom: verticalScale(40) }}
                showsVerticalScrollIndicator={false}
            >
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
                                style={[s.inputBox, { backgroundColor: T.surface, borderColor: T.border }]}
                            >
                                <MaterialCommunityIcons name="calendar" size={moderateScale(18)} color={T.muted} />
                                <Text style={{ marginLeft: scale(8), color: T.onBackground, fontWeight: "700" }}>
                                    {form.availability_from}
                                </Text>
                            </TouchableOpacity>
                        </View>

                        <Field
                            T={T}
                            style={{ flex: 1 }}
                            label="Bedrooms"
                            value={String(form.bedrooms)}
                            onChangeText={(t) => update({ bedrooms: t.replace(/\D/g, "") })}
                            keyboardType="numeric"
                            placeholder="0"
                        />
                    </View>

                    <View style={s.row}>
                        <Field
                            T={T}
                            style={{ flex: 1, marginRight: scale(8) }}
                            label="Sqft Area"
                            value={String(form.sqft_area)}
                            onChangeText={(t) => update({ sqft_area: t.replace(/\D/g, "") })}
                            keyboardType="numeric"
                            placeholder="0"
                        />
                        <Field
                            T={T}
                            style={{ flex: 1 }}
                            label="Floor"
                            value={String(form.floor)}
                            onChangeText={(t) => update({ floor: t.replace(/\D/g, "") })}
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
                                    <Text style={{ color: active ? T.onPrimary : T.chipText, fontWeight: "800" }}>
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
                    {/* <View style={s.row}>
                        <Field
                            T={T}
                            style={{ flex: 1, marginRight: scale(8) }}
                            label="Latitude"
                            value={String(form.location_lat)}
                            onChangeText={(t) => update({ location_lat: t })}
                            placeholder="e.g. 28.61"
                            keyboardType="decimal-pad"
                        />
                        <Field
                            T={T}
                            style={{ flex: 1 }}
                            label="Longitude"
                            value={String(form.location_long)}
                            onChangeText={(t) => update({ location_long: t })}
                            placeholder="e.g. 77.21"
                            keyboardType="decimal-pad"
                        />
                    </View> */}
                </Section>

                <Section title="Amenities & Rules" T={T}>
                    <ChipInput
                        T={T}
                        label="Add Amenity"
                        value={amenityInput}
                        onChangeText={setAmenityInput}
                        onAdd={addAmenity}
                        items={form.amenities}
                        onRemove={(i) => update({ amenities: form.amenities.filter((_, idx) => idx !== i) })}
                    />
                    <ChipInput
                        T={T}
                        label="Add Rule"
                        value={ruleInput}
                        onChangeText={setRuleInput}
                        onAdd={addRule}
                        items={form.rules}
                        onRemove={(i) => update({ rules: form.rules.filter((_, idx) => idx !== i) })}
                    />
                </Section>

                <Section title={`Media (min 5) — ${form.images.length} selected`} T={T}>
                    <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                        {form.images.map((m, idx) => (
                            <View key={idx} style={[s.mediaTile, { borderColor: T.border, backgroundColor: T.surface }]}>
                                <Image
                                    source={{ uri: m.uri || m }}
                                    style={s.mediaThumb}
                                    resizeMode="cover"
                                />
                                {String(m.type || "").startsWith("video") && (
                                    <View style={s.playBadge}>
                                        <MaterialCommunityIcons name="play" size={moderateScale(16)} color="#fff" />
                                    </View>
                                )}
                                <TouchableOpacity style={s.removeBtn} onPress={() => removeMedia(idx)}>
                                    <MaterialCommunityIcons name="close" size={moderateScale(14)} color="#fff" />
                                </TouchableOpacity>
                            </View>
                        ))}

                        <TouchableOpacity onPress={addMedia} style={[s.addTile, { borderColor: T.border, backgroundColor: T.surface }]}>
                            <MaterialCommunityIcons name="plus" size={moderateScale(22)} color={T.onBackground} />
                            <Text style={{ color: T.muted, marginTop: verticalScale(4), fontWeight: "700" }}>Add</Text>
                        </TouchableOpacity>
                    </View>
                    <Text style={{ color: form.images.length < 5 ? T.error : T.muted, marginTop: verticalScale(6) }}>
                        {form.images.length < 5 ? "Please upload at least 5 images or videos." : "You can add more if you like."}
                    </Text>
                </Section>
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
        </SafeAreaView>
    );
}

function Section({ title, T, children, cols }) {
    return (
        <View style={{ paddingHorizontal: scale(16), marginTop: verticalScale(12) }}>
            <Text style={{ color: T.onBackground, fontWeight: "800", fontSize: moderateScale(14) }}>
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
        <Text style={{ color: T.muted, fontWeight: "700", marginBottom: verticalScale(6) }}>
            {text}
        </Text>
    );
}

function Field({ T, label, style, multiline, ...rest }) {
    return (
        <View style={[{ marginBottom: verticalScale(10), flex: 1 }, style]}>
            <Label T={T} text={label} />
            <View style={[s.inputBox, { backgroundColor: T.surface, borderColor: T.border, height: multiline ? verticalScale(90) : verticalScale(44) }]}>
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

function PickerChips({ T, label, value, options, onSelect, style }) {
    return (
        <View style={[{ flex: 1 }, style]}>
            <Label T={T} text={label} />
            <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                {options.map((opt) => {
                    const active = value === opt;
                    return (
                        <TouchableOpacity
                            key={opt}
                            onPress={() => onSelect(opt)}
                            style={[
                                s.chip,
                                {
                                    backgroundColor: active ? T.primary : T.chipBg,
                                    borderColor: active ? T.primary : T.border,
                                },
                            ]}
                        >
                            <Text style={{ color: active ? T.onPrimary : T.chipText, fontWeight: "800" }}>
                                {opt.replace(/_/g, " ")}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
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
                    <View style={[s.inputBox, { backgroundColor: T.surface, borderColor: T.border }]}>
                        <TextInput
                            value={value}
                            onChangeText={onChangeText}
                            placeholder="Type & add"
                            placeholderTextColor={T.muted}
                            style={[s.input, { color: T.onBackground }]}
                        />
                    </View>
                </View>
                <TouchableOpacity onPress={onAdd} style={[s.addBtn, { backgroundColor: T.primary }]}>
                    <Text style={{ color: T.onPrimary, fontWeight: "800" }}>Add</Text>
                </TouchableOpacity>
            </View>

            <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: verticalScale(8) }}>
                {items.map((x, i) => (
                    <View key={`${x}-${i}`} style={[s.smallChip, { backgroundColor: T.surface, borderColor: T.border }]}>
                        <Text style={{ color: T.onBackground, fontWeight: "700" }}>{x}</Text>
                        <TouchableOpacity onPress={() => onRemove(i)} style={s.smallChipX}>
                            <MaterialCommunityIcons name="close" size={moderateScale(12)} color={T.muted} />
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
        <View style={[{ flex: 1, position: "relative", marginBottom: 10 }, style]}>
            <Text style={{ color: T.muted, fontWeight: "700", marginBottom: verticalScale(6) }}>
                {label}
            </Text>

            <TouchableOpacity
                onPress={() => setOpen((v) => !v)}
                activeOpacity={0.8}
                style={[
                    s.inputBox,
                    { backgroundColor: T.surface, borderColor: T.border, height: verticalScale(44) },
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
                                        color: active ? (T.primary || T.onBackground) : T.onBackground,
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
});
