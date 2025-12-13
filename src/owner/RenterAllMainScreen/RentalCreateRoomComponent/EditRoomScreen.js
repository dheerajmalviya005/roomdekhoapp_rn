import React, { useEffect, useMemo, useState } from "react";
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
} from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { launchImageLibrary } from "react-native-image-picker";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useTheme } from "../../../Constant/theme";

import { axiosInstance } from "../../../api/axiosInstance";
// ✅ NEW
import { updateRoom, patchRoomImage, uploadFile, deleteRoomImage, deleteRoomVideo, } from "../../../services/userService";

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
const TENANT_PREFS = [
    "FAMILY",
    "BACHELORS",
    "STUDENTS",
    "WORKING_PROFESSIONALS",
];

// 🔹 BACKEND JAISA CHAHIYE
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

const SAMPLE_DATA = {
    title: "City View Residency",
    description: "Corner apartment with ample light & cross ventilation.",
    rent: 11500,
    deposit: 30000,
    availability_from: "2025-10-08",
    bedrooms: "2BHK",
    sqft_area: 820,
    furnished_type: "SEMI_FURNISHED",
    floor: 4,
    living_preference: "INDEPENDENT",
    tenant_preferences: ["FAMILY"],
    images: [],
    amenities: ["Wi-Fi", "Laundry", "Gym", "CCTV"],
    rules: ["No smoking indoor"],
    location_address: "Near ABC University",
    location_lat: 28.6139,
    location_long: 77.209,
    area: "Downtown",
};

// 🔹 IMAGE URL NORMALIZER (same logic as userService.absolutize)
const absolutize = (url) => {
    if (!url || typeof url !== "string") return "";
    const trimmed = url.trim();
    if (!trimmed) return "";

    // already absolute / supported
    if (
        trimmed.startsWith("http://") ||
        trimmed.startsWith("https://") ||
        trimmed.startsWith("file://") ||
        trimmed.startsWith("asset://") ||
        trimmed.startsWith("data:")
    ) {
        return trimmed;
    }

    const base = axiosInstance?.defaults?.baseURL || "";
    if (!base) {
        console.log("⚠️ absolutize: baseURL missing, returning raw:", trimmed);
        return trimmed;
    }

    const cleanBase = base.replace(/\/$/, "");
    const path = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
    const full = `${cleanBase}${path}`;
    return full;
};

export default function EditRoomScreen({ route, navigation }) {
    const { theme: T, themeName } = useTheme();

    const roomIdFromParams =
        route?.params?.roomId ||
        route?.params?.room?.room_id ||
        route?.params?.room?.id ||
        null;

    const accessTokenFromParams = route?.params?.accessToken || null;

    const [roomId] = useState(roomIdFromParams);
    const [accessToken] = useState(accessTokenFromParams);

    const [form, setForm] = useState({
        title: "",
        description: "",
        rent: 0,
        deposit: 0,
        availability_from: toISO(new Date()),
        bedrooms: "",
        sqft_area: 0,
        furnished_type: "UNFURNISHED",
        floor: 0,
        living_preference: "INDEPENDENT",
        tenant_preferences: ["FAMILY"],
        images: [],
        amenities: [],
        rules: [],
        location_address: "",
        location_lat: 0,
        location_long: 0,
        area: "",
    });

    const [amenityInput, setAmenityInput] = useState("");
    const [ruleInput, setRuleInput] = useState("");
    const [showDate, setShowDate] = useState(false);
    const [heroIndex, setHeroIndex] = useState(0);

    useEffect(() => {
        const raw =
            route?.params?.prefill || route?.params?.room || SAMPLE_DATA;

        console.log("🛰️ EditRoomScreen → route.params:", route?.params);
        console.log("🛰️ EditRoomScreen → initial raw room:", raw);
        console.log("🛰️ EditRoomScreen → roomId:", roomId);
        console.log("🛰️ EditRoomScreen → accessToken present:", !!accessToken);

        const rawVideos =
            route?.params?.room?.videos ||
            route?.params?.videos ||
            raw?.videos ||
            [];

        console.log("🎥 EditRoomScreen → raw.videos:", raw?.videos);
        console.log("🎥 EditRoomScreen → route.params.room?.videos:", route?.params?.room?.videos);
        console.log("🎥 EditRoomScreen → FINAL rawVideos source:", rawVideos);

        // 🔹 IMAGES MAP
        const mappedImages = (raw.images || [])
            .map((u, idx) => {
                if (!u) return null;

                // Picker-style: { uri: "..." }
                if (typeof u === "object" && typeof u.uri === "string") {
                    const uri = absolutize(u.uri);
                    if (!uri) {
                        console.log(
                            "⚠️ Skipping picker image with invalid uri at index",
                            idx,
                            u
                        );
                        return null;
                    }
                    return { ...u, uri, type: u.type || "image/jpeg" };
                }

                if (typeof u === "object" && typeof u.url === "string") {
                    const uri = absolutize(u.url);
                    if (!uri) {
                        console.log(
                            "⚠️ Skipping backend image with invalid url at index",
                            idx,
                            u
                        );
                        return null;
                    }
                    return {
                        ...u,
                        uri,
                        type: u.type || "image/jpeg",
                    };
                }

                if (typeof u === "string") {
                    const uri = absolutize(u);
                    if (!uri) {
                        console.log(
                            "⚠️ Skipping string image with invalid url at index",
                            idx,
                            u
                        );
                        return null;
                    }
                    return { uri, type: "image/jpeg" };
                }

                console.log("⚠️ Skipping invalid image at index", idx, "value:", u);
                return null;
            })
            .filter(Boolean);

        // 🔹 VIDEOS MAP
        const mappedVideos = (rawVideos || [])
            .map((v, idx) => {
                if (!v) return null;

                const uri = absolutize(v.url || v.uri || "");
                if (!uri) {
                    console.log(
                        "⚠️ Skipping backend video with invalid url at index",
                        idx,
                        v
                    );
                    return null;
                }

                const videoObj = {
                    ...v,
                    uri,
                    type: v.type || "video/mp4",
                    isVideo: true,
                };

                console.log("🎥 MAPPED VIDEO OBJECT:", videoObj);
                return videoObj;
            })
            .filter(Boolean);

        const combinedMedia = [...mappedImages, ...mappedVideos];

        console.log("🧊 combinedMedia (images + videos):", combinedMedia);

        // 🔹 bedrooms normalize: agar API se number aya ho to bhi handle
        const rawBedrooms = raw.bedrooms ?? raw.bedrooms_label ?? "";
        const normalizedBedrooms = (() => {
            if (!rawBedrooms) return "";
            const upper = String(rawBedrooms).toUpperCase().trim();
            if (BEDROOM_OPTIONS.includes(upper)) return upper;

            // Agar sirf "1" ya "2" aaya ho to use BHK bana do
            if (/^\d+$/.test(upper)) {
                const guess = `${upper}BHK`;
                return BEDROOM_OPTIONS.includes(guess) ? guess : "";
            }
            return "";
        })();

        setForm({
            ...raw,
            rent: INR_FMT(raw.rent),
            deposit: INR_FMT(raw.deposit),
            bedrooms: normalizedBedrooms,
            images: combinedMedia, // ✅ images + videos dono
        });
    }, [route?.params, roomId, accessToken]);



    const canSubmit = useMemo(() => {
        const required =
            form.title.trim() &&
            form.area.trim() &&
            form.location_address.trim() &&
            form.availability_from &&
            form.bedrooms &&
            (Number(form.sqft_area) >= 0 || String(form.sqft_area) === "0") &&
            form.images.length >= 5;
        return !!required;
    }, [form]);

    const update = (patch) => setForm((p) => ({ ...p, ...patch }));
    const addMedia = async () => {
        try {
            const res = await launchImageLibrary({
                mediaType: "photo",
                selectionLimit: 10,
                includeBase64: false,
            });

            console.log("📸 addMedia → picker result:", res);

            if (res.didCancel) return;

            if (!roomId) {
                Alert.alert(
                    "Room missing",
                    "Room ID nahi mila, image upload nahi kar sakte."
                );
                return;
            }

            const assets = res.assets || [];
            const uploaded = [];

            for (const a of assets) {
                if (!a?.uri) {
                    console.log("⚠️ Skipping picked asset without uri:", a);
                    continue;
                }

                console.log("⏫ Uploading picked file to room images API:", {
                    roomId,
                    uri: a.uri,
                    type: a.type,
                    fileName: a.fileName,
                });

                try {
                    // 🔹 Yahi API hit ho rahi hai: /rooms/{roomId}/images
                    const img = await uploadFile({
                        kind: "image",
                        roomId,
                        file: {
                            uri: a.uri,
                            type: a.type || "image/jpeg",
                            fileName: a.fileName || `upload_${Date.now()}.jpg`,
                        },
                        onProgress: (pct) => {
                            console.log(
                                "⏫ uploadFile progress",
                                a.fileName || a.uri,
                                pct + "%"
                            );
                        },
                    });

                    console.log("✅ Uploaded image from picker:", img);

                    uploaded.push({
                        ...img,
                        uri: img.url, // Image component ke liye
                    });
                } catch (e) {
                    console.log("❌ uploadFile failed for asset:", a, e);
                    // Optional: ek image fail ho jaye to bhi baaki continue
                }
            }

            if (!uploaded.length) {
                Alert.alert("Upload failed", "Koi bhi image upload nahi ho payi.");
                return;
            }

            const merged = [...form.images, ...uploaded].slice(0, 60);
            console.log("📸 addMedia → merged images after upload:", merged);
            update({ images: merged });
        } catch (e) {
            console.log("❌ addMedia → error:", e);
            Alert.alert("Media Picker Error", String(e.message || e));
        }
    };

    const removeMedia = async (idx) => {
        const m = form.images[idx];
        if (!m) return;

        const rawUri =
            typeof m === "string"
                ? m
                : m?.uri || m?.url || "";
        const uri = absolutize(rawUri);

        const isVideo =
            m.isVideo ||
            String(m.type || "").startsWith("video") ||
            /\.(mp4|mov|mkv|avi)$/i.test(uri);

        console.log("🗑 removeMedia → idx:", idx, {
            isVideo,
            uri,
            media_id: m.media_id,
        });

        // 1️⃣ Pehle UI se turant hata do (optimistic)
        setForm((prev) => ({
            ...prev,
            images: prev.images.filter((_, i) => i !== idx),
        }));

        // 2️⃣ Agar roomId nahi mila to sirf local delete
        if (!roomId) {
            console.log("⚠️ removeMedia: roomId missing, only local remove");
            return;
        }

        try {
            if (isVideo) {
                // 🎥 VIDEO DELETE → /rooms/{room_id}/video
                console.log("🗑 removeMedia → calling deleteRoomVideo...", {
                    roomId,
                });

                await deleteRoomVideo({
                    roomId,
                    accessToken,
                });

                console.log("✅ removeMedia → deleteRoomVideo success");
            } else {
                // 🖼 IMAGE DELETE → /rooms/{room_id}/images/{media_id}
                const mediaId = m.media_id;
                if (!mediaId) {
                    console.log(
                        "⚠️ removeMedia: no media_id found for image, only local remove"
                    );
                    return;
                }

                console.log("🗑 removeMedia → calling deleteRoomImage...", {
                    roomId,
                    mediaId,
                });

                await deleteRoomImage({
                    roomId,
                    mediaId,
                    accessToken,
                });

                console.log("✅ removeMedia → deleteRoomImage success");
            }
        } catch (err) {
            console.log(
                "❌ removeMedia → delete error:",
                err?.status,
                err?.data || err?.message || err
            );

            Alert.alert(
                "Delete Failed",
                `Media delete server pe fail ho gayi.\nStatus: ${err?.status || "?"
                }\n${JSON.stringify(err?.data || err?.message || err, null, 2)}`
            );
        }
    };


    const toggleTenant = (tag) => {
        const set = new Set(form.tenant_preferences);
        if (set.has(tag)) set.delete(tag);
        else set.add(tag);
        const arr = Array.from(set);
        console.log("👥 toggleTenant → tag:", tag, "result:", arr);
        update({ tenant_preferences: arr });
    };

    const addAmenity = () => {
        const v = amenityInput.trim();
        if (!v) return;
        const arr = [...form.amenities, v];
        console.log("➕ addAmenity →", v, "→", arr);
        update({ amenities: arr });
        setAmenityInput("");
    };

    const addRule = () => {
        const v = ruleInput.trim();
        if (!v) return;
        const arr = [...form.rules, v];
        console.log("➕ addRule →", v, "→", arr);
        update({ rules: arr });
        setRuleInput("");
    };

    const onSave = async () => {
        if (!canSubmit) {
            Alert.alert(
                "Missing info",
                "Please fill required fields and keep at least 5 images/videos."
            );
            return;
        }

        const bedroomsStr =
            form.bedrooms === null || form.bedrooms === undefined
                ? ""
                : String(form.bedrooms).trim();

        console.log(
            "🔍 bedrooms before payload:",
            form.bedrooms,
            "→",
            bedroomsStr,
            "typeof:",
            typeof bedroomsStr
        );

        const payload = {
            title: form.title.trim(),
            description: form.description.trim(),
            rent: fromINR(form.rent),
            deposit: fromINR(form.deposit),
            availability_from: form.availability_from,
            bedrooms: bedroomsStr,
            sqft_area: Number(form.sqft_area) || 0,
            furnished_type: form.furnished_type,
            floor: Number(form.floor) || 0,
            living_preference: form.living_preference,
            tenant_preferences: form.tenant_preferences,
            images: form.images
                .map((m, idx) => {
                    const rawUri =
                        typeof m === "string"
                            ? m
                            : m?.uri || m?.url || "";

                    if (!rawUri) {
                        console.log("⛔ Skipping image without uri at index", idx, m);
                        return null;
                    }

                    // ❌ Local picker image (jo tum screenshot me dekh rahe ho)
                    if (rawUri.startsWith("file://")) {
                        console.log("⛔ Skipping local file uri from payload:", rawUri);
                        return null;
                    }

                    // Absolutize (in case backend ne relative path diya ho)
                    const uri = absolutize(rawUri);

                    // Sirf http/https allow
                    if (
                        !uri.startsWith("http://") &&
                        !uri.startsWith("https://")
                    ) {
                        console.log(
                            "⛔ Skipping non-http(s) image in payload:",
                            uri
                        );
                        return null;
                    }

                    return uri;
                })
                .filter(Boolean),

            amenities: form.amenities,
            rules: form.rules,
            location_address: form.location_address.trim(),
            location_lat: Number(form.location_lat) || 0,
            location_long: Number(form.location_long) || 0,
            area: form.area.trim(),
        };

        console.log("🛰️ EditRoom → roomId:", roomId);
        console.log(
            "🛰️ EditRoom → final payload:",
            JSON.stringify(payload, null, 2)
        );
        console.log(
            "🛰️ EditRoom → typeof payload.bedrooms:",
            typeof payload.bedrooms,
            "value:",
            payload.bedrooms
        );
        console.log("🛰️ EditRoom → accessToken present:", !!accessToken);

        if (!roomId) {
            console.log("❌ EditRoom → roomId missing, aborting PATCH");
            Alert.alert("Error", "Room ID missing. Cannot update room.");
            return;
        }

        try {
            const res = await updateRoom(roomId, payload, accessToken);

            console.log(
                "✅ EditRoom → updateRoom success:",
                typeof res === "object" ? JSON.stringify(res, null, 2) : res
            );

            Alert.alert("Saved", "Room updated successfully.", [
                {
                    text: "OK",
                    onPress: () => navigation?.goBack?.(),
                },
            ]);
        } catch (err) {
            console.log(
                "❌ EditRoom → updateRoom error:",
                err?.status,
                err?.data || err?.message || err
            );

            Alert.alert(
                "Update Failed",
                `Status: ${err?.status || "?"}\n${JSON.stringify(
                    err?.data || err?.message || err,
                    null,
                    2
                )}`
            );
        }
    };

    const onHeroScroll = (e) => {
        const width = e.nativeEvent.layoutMeasurement.width || 1;
        const x = e.nativeEvent.contentOffset.x || 0;
        const idx = Math.round(x / width);
        if (idx !== heroIndex) setHeroIndex(idx);
    };

    const hasHeroImages = Array.isArray(form.images) && form.images.length > 0;

    return (
        <SafeAreaView
            style={{
                flex: 1,
                backgroundColor: T.background,
                marginTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
            }}
        >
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
                    Edit Room
                </Text>

                <TouchableOpacity
                    disabled={!canSubmit}
                    onPress={onSave}
                    style={[
                        s.saveBtn,
                        { backgroundColor: canSubmit ? T.primary : T.disabled },
                    ]}
                >
                    <Text
                        style={{
                            color: canSubmit ? T.onPrimary : T.onBackground,
                            fontWeight: "800",
                        }}
                    >
                        Save
                    </Text>
                </TouchableOpacity>
            </View>

            <ScrollView
                contentContainerStyle={{ paddingBottom: verticalScale(40) }}
                showsVerticalScrollIndicator={false}
            >
                {/* 🔹 BASIC INFO */}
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

                {/* 🔹 PRICING */}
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

                {/* 🔹 AVAILABILITY & SPECS */}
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

                        {/* 🔹 Bedrooms ab dropdown hai */}
                        <DropdownSelect
                            T={T}
                            label="Bedrooms*"
                            value={form.bedrooms}
                            options={BEDROOM_OPTIONS}
                            onSelect={(v) => update({ bedrooms: v })}
                            style={{ flex: 1 }}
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

                    <View style={[s.row, { zIndex: 20 }]}>
                        <DropdownSelect
                            T={T}
                            label="Furnished Type"
                            value={form.furnished_type}
                            options={FURNISHED}
                            onSelect={(v) => update({ furnished_type: v })}
                            style={{ marginRight: scale(8) }}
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

                {/* 🔹 LOCATION */}
                <Section title="Location" T={T}>
                    <Field
                        T={T}
                        label="Area*"
                        value={form.area}
                        onChangeText={(t) => update({ area: t })}
                        placeholder="e.g. Downtown"
                    />
                    <Field
                        T={T}
                        label="Full Address*"
                        value={form.location_address}
                        onChangeText={(t) =>
                            update({ location_address: t })
                        }
                        placeholder="House / Street / Landmark"
                    />
                </Section>

                {/* 🔹 AMENITIES & RULES */}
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
                                amenities: form.amenities.filter(
                                    (_, idx) => idx !== i
                                ),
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
                                rules: form.rules.filter(
                                    (_, idx) => idx !== i
                                ),
                            })
                        }
                    />
                </Section>

                <Section
                    title={`Media (min 5) — ${form.images.length} selected`}
                    T={T}
                >
                    <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                        {console.log("🧾 form.images in MEDIA SECTION:", form.images)}

                        {form.images.map((m, idx) => {
                            const rawUri =
                                typeof m === "string"
                                    ? m
                                    : m?.uri || m?.url || "";
                            const uri = absolutize(rawUri);

                            if (!uri || typeof uri !== "string") {
                                console.log(
                                    "⚠️ Skipping image without valid uri at index",
                                    idx,
                                    m
                                );
                                return null;
                            }

                            const isVideo =
                                m.isVideo || // 👈 useEffect me set kiya hai
                                String(m.type || "").startsWith("video") ||
                                /\.(mp4|mov|mkv|avi)$/i.test(uri);

                            if (isVideo) {
                                console.log("🎥 RENDERING VIDEO TILE:", {
                                    idx,
                                    uri,
                                    type: m.type,
                                    media_id: m.media_id,
                                });
                            }

                            return (
                                <View
                                    key={m.media_id || idx}
                                    style={[
                                        s.mediaTile,
                                        {
                                            borderColor: T.border,
                                            backgroundColor: T.surface,
                                        },
                                    ]}
                                >
                                    {isVideo ? (
                                        <View
                                            style={[
                                                s.mediaThumb,
                                                {
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    backgroundColor: "rgba(0,0,0,0.7)",
                                                },
                                            ]}
                                        >
                                            <MaterialCommunityIcons
                                                name="play-circle-outline"
                                                size={moderateScale(24)}
                                                color="#fff"
                                            />
                                            <Text
                                                style={{
                                                    color: "#fff",
                                                    fontSize: moderateScale(10),
                                                    marginTop: verticalScale(2),
                                                    fontWeight: "700",
                                                }}
                                            >
                                                Video
                                            </Text>
                                        </View>
                                    ) : (
                                        <Image
                                            source={{ uri }}
                                            style={s.mediaThumb}
                                            resizeMode="cover"
                                        />
                                    )}

                                    {isVideo && (
                                        <View style={s.playBadge}>
                                            <MaterialCommunityIcons
                                                name="play"
                                                size={moderateScale(16)}
                                                color="#fff"
                                            />
                                        </View>
                                    )}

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

                        <TouchableOpacity
                            onPress={addMedia}
                            style={[
                                s.addTile,
                                {
                                    borderColor: T.border,
                                    backgroundColor: T.surface,
                                },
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
                            color: form.images.length < 5 ? T.error : T.muted,
                            marginTop: verticalScale(6),
                        }}
                    >
                        {form.images.length < 5
                            ? "Please keep at least 5 images/videos."
                            : "Looks good."}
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
        <View
            style={{
                paddingHorizontal: scale(16),
                marginTop: verticalScale(12),
            }}
        >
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
        <View
            style={[
                { marginBottom: verticalScale(10), flex: 1 },
                style,
            ]}
        >
            <Label T={T} text={label} />
            <View
                style={[
                    s.inputBox,
                    {
                        backgroundColor: T.surface,
                        borderColor: T.border,
                        height: multiline
                            ? verticalScale(90)
                            : verticalScale(44),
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
function ChipInput({
    T,
    label,
    value,
    onChangeText,
    onAdd,
    items,
    onRemove,
}) {
    return (
        <View style={{ marginBottom: verticalScale(10) }}>
            <Label T={T} text={label} />
            <View style={{ flexDirection: "row" }}>
                <View style={{ flex: 1 }}>
                    <View
                        style={[
                            s.inputBox,
                            {
                                backgroundColor: T.surface,
                                borderColor: T.border,
                            },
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
                    <Text
                        style={{
                            color: T.onPrimary,
                            fontWeight: "800",
                        }}
                    >
                        Add
                    </Text>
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
                            {
                                backgroundColor: T.surface,
                                borderColor: T.border,
                            },
                        ]}
                    >
                        <Text
                            style={{
                                color: T.onBackground,
                                fontWeight: "700",
                            }}
                        >
                            {x}
                        </Text>
                        <TouchableOpacity
                            onPress={() => onRemove(i)}
                            style={s.smallChipX}
                        >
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
function DropdownSelect({
    T,
    label,
    value,
    options = [],
    onSelect,
    style,
}) {
    const [open, setOpen] = useState(false);

    const pretty = (s) => (s || "").replace(/_/g, " ");

    return (
        <View
            style={[
                { flex: 1, position: "relative", marginBottom: 10 },
                style,
            ]}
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
                activeOpacity={0.8}
                onPress={() => setOpen((p) => !p)}
                style={[
                    {
                        borderWidth: 1,
                        borderRadius: scale(12),
                        paddingHorizontal: scale(10),
                        minHeight: verticalScale(44),
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                    },
                    { backgroundColor: T.surface, borderColor: T.border },
                ]}
            >
                <Text
                    style={{
                        color: T.onBackground,
                        fontWeight: "700",
                    }}
                >
                    {value ? pretty(value) : "Select"}
                </Text>
                <MaterialCommunityIcons
                    name={open ? "chevron-up" : "chevron-down"}
                    size={moderateScale(20)}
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
                        },
                        { backgroundColor: T.elevated, borderColor: T.border },
                    ]}
                >
                    {options.map((opt) => {
                        const selected = value === opt;
                        return (
                            <TouchableOpacity
                                key={opt}
                                onPress={() => {
                                    onSelect?.(opt);
                                    setOpen(false);
                                }}
                                style={{
                                    paddingHorizontal: scale(12),
                                    paddingVertical: verticalScale(10),
                                    flexDirection: "row",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                }}
                            >
                                <Text
                                    style={{
                                        color: selected
                                            ? T.primary || T.info
                                            : T.onSurface,
                                        fontWeight: selected ? "800" : "600",
                                    }}
                                >
                                    {pretty(opt)}
                                </Text>
                                {selected ? (
                                    <MaterialCommunityIcons
                                        name="check"
                                        size={moderateScale(16)}
                                        color={T.primary || T.info}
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
        width: (scale(400) - scale(0) * 0 - scale(5) * 2) / 4,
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
        width: (scale(400) - scale(0) * 0 - scale(5) * 2) / 4,
        height: verticalScale(70),
        borderRadius: scale(10),
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center",
    },

    heroBox: {
        width: "100%",
        height: verticalScale(220),
        borderRadius: scale(16),
        borderWidth: 1,
        overflow: "hidden",
    },
    heroImg: {
        width: scale(400) - scale(32),
        height: "100%",
    },
    heroDotsWrap: {
        position: "absolute",
        bottom: verticalScale(8),
        alignSelf: "center",
        paddingHorizontal: scale(8),
        paddingVertical: verticalScale(4),
        borderRadius: scale(20),
        flexDirection: "row",
        gap: scale(4),
    },
    heroDot: {
        width: scale(14),
        height: scale(6),
        borderRadius: scale(6),
        borderWidth: 1,
    },
});
