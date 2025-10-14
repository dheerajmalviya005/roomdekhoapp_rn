import React, { useEffect, useMemo, useRef, useState } from "react";
import {
    SafeAreaView,
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    StatusBar,
    Modal,
    FlatList,
    Image,
    LayoutAnimation,
    UIManager,
} from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { useTheme } from "../../../../Constant/theme";

/* Enable LayoutAnimation on Android */
if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

/* ------------------------------- constants -------------------------------- */
const A = (x) => (Array.isArray(x) ? x : []);
const INR = (n) => (typeof n === "number" ? "₹" + n.toLocaleString("en-IN") : "₹0");
const required = (v) => !!String(v || "").trim();

const FURNISHED = [
    { id: "UNFURNISHED", label: "Unfurnished" },
    { id: "SEMI_FURNISHED", label: "Semi Furnished" },
    { id: "FURNISHED", label: "Furnished" },
];

const LIVING = [
    { id: "INDEPENDENT", label: "Independent" },
    { id: "SHARED", label: "Shared" },
    { id: "PG", label: "PG" },
];

const TENANT_PREF = [
    { id: "FAMILY", label: "Family" },
    { id: "BACHELOR", label: "Bachelor" },
    { id: "COUPLE", label: "Couple" },
    { id: "STUDENTS", label: "Students" },
];

const DEFAULT_AMENITIES = [
    "Wi-Fi",
    "Laundry",
    "CCTV",
    "Housekeeping",
    "Gym",
    "Power Backup",
    "AC",
    "Study Room",
    "Parking",
];

const DEFAULT_RULES = ["No smoking", "No loud music after 10pm", "No pets", "ID required at move-in"];

/* Simulate picking media */
const toImageSource = (val) => {
    if (!val) return null;
    if (typeof val === "number") return val;
    if (typeof val === "string") {
        if (val.startsWith("file://") || val.startsWith("content://")) return { uri: val };
        if (val.startsWith("/")) return { uri: `file://${val}` };
        return { uri: val };
    }
    if (val?.uri) return { uri: val.uri };
    return null;
};

/* ---------------------------------- screen --------------------------------- */
export default function EditRoomScreen({ navigation, route }) {
    const { theme: T, themeName } = useTheme();

    const incoming = route?.params?.item || {};
    const [form, setForm] = useState({
        title: "",
        description: "",
        rent: "",
        deposit: "",
        availability_from: "",
        bedrooms: "",
        sqft_area: "",
        furnished_type: "UNFURNISHED",
        floor: "",
        living_preference: "INDEPENDENT",
        tenant_preferences: ["FAMILY"],
        images: [],
        amenities: [],
        rules: [],
        location_address: "",
        location_lat: "",
        location_long: "",
        area: "",
    });

    const [errors, setErrors] = useState({});
    const [picker, setPicker] = useState({ open: false, type: null });
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        // Prefill from route (edit mode)
        if (incoming) {
            setForm((p) => ({
                ...p,
                title: incoming.title ?? "",
                description: incoming.description ?? "",
                rent: String(incoming.rent ?? ""),
                deposit: String(incoming.deposit ?? ""),
                availability_from: incoming.availability_from ?? "",
                bedrooms: String(incoming.bedrooms ?? ""),
                sqft_area: String(incoming.sqft_area ?? ""),
                furnished_type: incoming.furnished_type ?? "UNFURNISHED",
                floor: String(incoming.floor ?? ""),
                living_preference: incoming.living_preference ?? "INDEPENDENT",
                tenant_preferences: A(incoming.tenant_preferences?.length ? incoming.tenant_preferences : ["FAMILY"]),
                images: A(incoming.images?.length ? incoming.images : [
                    "https://picsum.photos/600/420?1",
                    "https://picsum.photos/600/420?2",
                    "https://picsum.photos/600/420?3",
                    "https://picsum.photos/600/420?4",
                    "https://picsum.photos/600/420?5",
                ]),
                amenities: A(incoming.amenities?.length ? incoming.amenities : DEFAULT_AMENITIES.slice(0, 6)),
                rules: A(incoming.rules?.length ? incoming.rules : DEFAULT_RULES.slice(0, 2)),
                location_address: incoming.location_address ?? "",
                location_lat: String(incoming.location_lat ?? ""),
                location_long: String(incoming.location_long ?? ""),
                area: incoming.area ?? "",
            }));
        }
    }, [route?.params?.item]);

    const setVal = (k, v) => setForm((p) => ({ ...p, [k]: v }));

    const validate = () => {
        const e = {};
        if (!required(form.title)) e.title = "Title is required";
        if (!required(form.description) || form.description.trim().length < 10) e.description = "Add a short description";
        if (!required(form.rent) || Number.isNaN(Number(form.rent))) e.rent = "Enter valid rent";
        if (!required(form.deposit) || Number.isNaN(Number(form.deposit))) e.deposit = "Enter valid deposit";
        if (!required(form.availability_from)) e.availability_from = "Pick availability date";
        if (!required(form.bedrooms) || Number.isNaN(Number(form.bedrooms))) e.bedrooms = "Enter bedrooms";
        if (!required(form.sqft_area) || Number.isNaN(Number(form.sqft_area))) e.sqft_area = "Enter area";
        if (!required(form.floor) || Number.isNaN(Number(form.floor))) e.floor = "Enter floor";
        if (A(form.images).length < 5) e.images = "Please keep at least 5 images/videos";
        if (!required(form.location_address)) e.location_address = "Address is required";
        if (!required(form.area)) e.area = "Area is required";
        if (form.location_lat !== "" && isNaN(Number(form.location_lat))) e.location_lat = "Latitude must be a number";
        if (form.location_long !== "" && isNaN(Number(form.location_long))) e.location_long = "Longitude must be a number";
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const canSave = useMemo(() => {
        const ok =
            required(form.title) &&
            required(form.rent) &&
            required(form.deposit) &&
            required(form.availability_from) &&
            required(form.location_address) &&
            A(form.images).length >= 5 &&
            !submitting;
        return ok;
    }, [form, submitting]);

    /* ------------------------------ media actions ----------------------------- */
    const addMedia = () => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        const rnd = Math.floor(Math.random() * 9999);
        setVal("images", [...A(form.images), `https://picsum.photos/600/420?img=${rnd}`]);
    };
    const removeMedia = (idx) => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setVal("images", A(form.images).filter((_, i) => i !== idx));
    };

    /* ------------------------------- list edits ------------------------------- */
    const addAmenity = () => {
        const next = DEFAULT_AMENITIES.find((a) => !A(form.amenities).includes(a)) || `Amenity ${A(form.amenities).length + 1}`;
        setVal("amenities", [...A(form.amenities), next]);
    };
    const removeAmenity = (i) => setVal("amenities", A(form.amenities).filter((_, x) => x !== i));

    const addRule = () => {
        const next = DEFAULT_RULES.find((r) => !A(form.rules).includes(r)) || `Rule ${A(form.rules).length + 1}`;
        setVal("rules", [...A(form.rules), next]);
    };
    const removeRule = (i) => setVal("rules", A(form.rules).filter((_, x) => x !== i));

    /* --------------------------------- pickers -------------------------------- */
    const openPicker = (type) => setPicker({ open: true, type });
    const onPick = (val) => {
        if (picker.type === "furnished") setVal("furnished_type", val);
        if (picker.type === "living") setVal("living_preference", val);
        setPicker({ open: false, type: null });
    };

   const toggleTenantPref = (id) => {
  LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
  const curr = A(form.tenant_preferences);
  setVal(
    "tenant_preferences",
    curr.includes(id) ? curr.filter((t) => t !== id) : [...curr, id]
  );
};


    /* ---------------------------------- save ---------------------------------- */
    const onSave = () => {
        if (!validate()) return;
        setSubmitting(true);
        // simulate API
        setTimeout(() => {
            setSubmitting(false);
            navigation?.goBack?.();
        }, 800);
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: T.background }}>
            <StatusBar
                barStyle={themeName === "dark" ? "light-content" : "dark-content"}
                backgroundColor={T.background}
            />

            {/* Header */}
            <View style={[styles.header, { borderBottomColor: T.border, backgroundColor: T.elevated }]}>
                <TouchableOpacity onPress={() => navigation?.goBack?.()} style={[styles.hBtn, { backgroundColor: T.surface }]}>
                    <MaterialCommunityIcons name="arrow-left" size={moderateScale(18)} color={T.onBackground} />
                </TouchableOpacity>
                <Text style={[styles.hTitle, { color: T.onBackground }]}>Edit Room</Text>
                <View style={{ width: scale(36) }} />
            </View>

            <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingHorizontal: scale(16), paddingBottom: verticalScale(120) }}
                >
                    {/* Media */}
                    <Section title={`Media (min 5) — ${A(form.images).length} selected`} T={T}>
                        <AttachmentGrid
                            T={T}
                            items={A(form.images)}
                            onAdd={addMedia}
                            onRemove={removeMedia}
                        />
                        <Text style={{ marginTop: verticalScale(8), color: A(form.images).length < 5 ? T.error : T.muted, fontWeight: "700" }}>
                            {A(form.images).length < 5 ? "Please keep at least 5 images/videos." : "Looks good."}
                        </Text>
                    </Section>

                    {/* Basic */}
                    <Section title="Basic" T={T}>
                        <Field
                            T={T}
                            label="Title"
                            value={form.title}
                            onChangeText={(v) => setVal("title", v)}
                            placeholder="City View Residency, Near ABC University"
                            icon="format-title"
                            error={errors.title}
                        />
                        <Divider T={T} />
                        <FieldMultiline
                            T={T}
                            label="Description"
                            value={form.description}
                            onChangeText={(v) => setVal("description", v)}
                            placeholder="Write a short, compelling description of the property…"
                            icon="text-box-outline"
                            numberOfLines={4}
                            error={errors.description}
                        />
                    </Section>

                    {/* Pricing & Dates */}
                    <Section title="Pricing & Availability" T={T}>
                        <FieldNumber
                            T={T}
                            label="Rent (per month)"
                            value={form.rent}
                            onChangeText={(v) => setVal("rent", v.replace(/[^0-9]/g, ""))}
                            placeholder="11500"
                            icon="cash-100"
                            rightText={INR(Number(form.rent || 0))}
                            error={errors.rent}
                        />
                        <Divider T={T} />
                        <FieldNumber
                            T={T}
                            label="Deposit"
                            value={form.deposit}
                            onChangeText={(v) => setVal("deposit", v.replace(/[^0-9]/g, ""))}
                            placeholder="30000"
                            icon="cash-refund"
                            rightText={INR(Number(form.deposit || 0))}
                            error={errors.deposit}
                        />
                        <Divider T={T} />
                        <Field
                            T={T}
                            label="Availability from"
                            value={form.availability_from}
                            onChangeText={(v) => setVal("availability_from", v)}
                            placeholder="YYYY-MM-DD"
                            icon="calendar"
                            error={errors.availability_from}
                        />
                    </Section>

                    {/* Specs */}
                    <Section title="Specifications" T={T}>
                        <FieldNumber
                            T={T}
                            label="Bedrooms"
                            value={form.bedrooms}
                            onChangeText={(v) => setVal("bedrooms", v.replace(/[^0-9]/g, ""))}
                            placeholder="2"
                            icon="bed"
                            error={errors.bedrooms}
                        />
                        <Divider T={T} />
                        <FieldNumber
                            T={T}
                            label="Area (sqft)"
                            value={form.sqft_area}
                            onChangeText={(v) => setVal("sqft_area", v.replace(/[^0-9]/g, ""))}
                            placeholder="820"
                            icon="ruler-square"
                            error={errors.sqft_area}
                        />
                        <Divider T={T} />
                        <PickerRow
                            T={T}
                            label="Furnished type"
                            valueLabel={FURNISHED.find((x) => x.id === form.furnished_type)?.label}
                            onPress={() => openPicker("furnished")}
                            icon="sofa"
                        />
                        <Divider T={T} />
                        <FieldNumber
                            T={T}
                            label="Floor"
                            value={form.floor}
                            onChangeText={(v) => setVal("floor", v.replace(/[^0-9]/g, ""))}
                            placeholder="4"
                            icon="stairs"
                            error={errors.floor}
                        />
                        <Divider T={T} />
                        <PickerRow
                            T={T}
                            label="Living preference"
                            valueLabel={LIVING.find((x) => x.id === form.living_preference)?.label}
                            onPress={() => openPicker("living")}
                            icon="home-city"
                            last
                        />
                    </Section>

                    {/* Tenant preferences */}
                    <Section title="Tenant preferences" T={T}>
                        <View style={{ paddingHorizontal: scale(10), paddingBottom: verticalScale(8), flexDirection: "row", flexWrap: "wrap" }}>
                            {TENANT_PREF.map((t) => {
                                const on = form.tenant_preferences.includes(t.id);
                                return (
                                    <TouchableOpacity
                                        key={t.id}
                                        onPress={() => toggleTenantPref(t.id)}
                                        style={[
                                            styles.chip,
                                            on ? { backgroundColor: T.primary, borderColor: T.primary } : { backgroundColor: T.chipBg, borderColor: T.border },
                                        ]}
                                    >
                                        <Text style={{ color: on ? T.onPrimary : T.chipText, fontWeight: "800", fontSize: moderateScale(12) }}>
                                            {t.label}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </Section>

                    {/* Amenities */}
                    <Section title="Amenities" T={T}>
                        <EditablePills
                            T={T}
                            items={A(form.amenities)}
                            onAdd={addAmenity}
                            onRemove={removeAmenity}
                            addLabel="Add amenity"
                            icon="puzzle-plus"
                        />
                    </Section>

                    {/* Rules */}
                    <Section title="House rules" T={T}>
                        <EditablePills
                            T={T}
                            items={A(form.rules)}
                            onAdd={addRule}
                            onRemove={removeRule}
                            addLabel="Add rule"
                            icon="clipboard-plus-outline"
                        />
                    </Section>

                    {/* Location */}
                    <Section title="Location" T={T}>
                        <Field
                            T={T}
                            label="Address"
                            value={form.location_address}
                            onChangeText={(v) => setVal("location_address", v)}
                            placeholder="Near ABC University"
                            icon="map-marker"
                            error={errors.location_address}
                        />
                        <Divider T={T} />
                        <Field
                            T={T}
                            label="Area / Locality"
                            value={form.area}
                            onChangeText={(v) => setVal("area", v)}
                            placeholder="Downtown"
                            icon="map"
                            error={errors.area}
                        />
                        <Divider T={T} />
                        <Field
                            T={T}
                            label="Latitude"
                            value={form.location_lat}
                            onChangeText={(v) => setVal("location_lat", v)}
                            placeholder="28.6139"
                            icon="latitude"
                            error={errors.location_lat}
                        />
                        <Divider T={T} />
                        <Field
                            T={T}
                            label="Longitude"
                            value={form.location_long}
                            onChangeText={(v) => setVal("location_long", v)}
                            placeholder="77.2090"
                            icon="longitude"
                            error={errors.location_long}
                            last
                        />

                        {/* tiny map preview (static) */}
                        <View style={{ marginTop: verticalScale(10), borderRadius: scale(12), overflow: "hidden", borderWidth: 1, borderColor: T.border }}>
                            <Image
                                source={{ uri: "https://picsum.photos/800/280?blur=1" }}
                                style={{ width: "100%", height: verticalScale(140) }}
                                resizeMode="cover"
                            />
                            <View style={{ position: "absolute", left: scale(10), bottom: scale(8), padding: scale(8), backgroundColor: T.surface + "DD", borderRadius: scale(8) }}>
                                <Text style={{ color: T.onBackground, fontWeight: "800" }}>{form.area || "—"}</Text>
                                <Text style={{ color: T.muted, fontWeight: "700", fontSize: moderateScale(11) }}>
                                    {form.location_lat || "—"}, {form.location_long || "—"}
                                </Text>
                            </View>
                        </View>
                    </Section>
                </ScrollView>
            </KeyboardAvoidingView>

            {/* Save Bar */}
            <View style={[styles.saveBar, { borderTopColor: T.border, backgroundColor: T.elevated }]}>
                <View>
                    <Text style={{ color: T.onBackground, fontWeight: "800", fontSize: moderateScale(12) }}>
                        {canSave ? "Ready to save" : "Complete required fields"}
                    </Text>
                    <Text style={{ color: T.muted, fontWeight: "700", fontSize: moderateScale(11), marginTop: verticalScale(2) }}>
                        {A(form.images).length}/5 media • {form.bedrooms || 0} BR • {form.sqft_area || 0} sqft
                    </Text>
                </View>
                <TouchableOpacity
                    onPress={onSave}
                    disabled={!canSave}
                    style={[styles.primaryBtn, { backgroundColor: canSave ? T.primary : T.disabled }]}
                    activeOpacity={0.9}
                >
                    <MaterialCommunityIcons name={submitting ? "loading" : "content-save"} size={moderateScale(16)} color={T.onPrimary} />
                    <Text style={{ marginLeft: scale(8), color: T.onPrimary, fontWeight: "800", fontSize: moderateScale(12) }}>
                        {submitting ? "Saving…" : "Save changes"}
                    </Text>
                </TouchableOpacity>
            </View>

            {/* pickers */}
            <PickerModal
                T={T}
                visible={picker.open && picker.type === "furnished"}
                title="Select furnished type"
                options={FURNISHED}
                value={form.furnished_type}
                onClose={() => setPicker({ open: false, type: null })}
                onPick={onPick}
            />
            <PickerModal
                T={T}
                visible={picker.open && picker.type === "living"}
                title="Select living preference"
                options={LIVING}
                value={form.living_preference}
                onClose={() => setPicker({ open: false, type: null })}
                onPick={onPick}
            />
        </SafeAreaView>
    );
}

/* -------------------------------- components ------------------------------- */
function Section({ title, T, children }) {
    return (
        <View style={{ marginTop: verticalScale(12) }}>
            <Text style={{ color: T.onBackground, fontWeight: "800", fontSize: moderateScale(14), marginBottom: verticalScale(8) }}>
                {title}
            </Text>
            <View style={[styles.card, { backgroundColor: T.elevated, borderColor: T.border }]}>{children}</View>
        </View>
    );
}

function Divider({ T }) {
    return <View style={{ height: 1, backgroundColor: T.border, marginHorizontal: scale(10) }} />;
}

function Field({ T, label, value, onChangeText, placeholder, icon, error, last }) {
    return (
        <View style={{ borderBottomWidth: last ? 0 : 1, borderBottomColor: T.border }}>
            <View style={styles.row}>
                <View style={[styles.leftIcon, { backgroundColor: T.surface }]}>
                    <MaterialCommunityIcons name={icon} size={moderateScale(18)} color={T.onBackground} />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.label, { color: T.muted }]}>{label}</Text>
                    <TextInput
                        value={value}
                        onChangeText={onChangeText}
                        placeholder={placeholder}
                        placeholderTextColor={T.muted}
                        style={[styles.input, { color: T.onBackground }]}
                    />
                </View>
            </View>
            {!!error && <Text style={[styles.error, { color: T.error }]}>{error}</Text>}
        </View>
    );
}

function FieldMultiline({ T, label, value, onChangeText, placeholder, icon, numberOfLines = 4, error, last }) {
    return (
        <View style={{ borderBottomWidth: last ? 0 : 1, borderBottomColor: T.border }}>
            <View style={[styles.row, { alignItems: "flex-start" }]}>
                <View style={[styles.leftIcon, { backgroundColor: T.surface, marginTop: verticalScale(10) }]}>
                    <MaterialCommunityIcons name={icon} size={moderateScale(18)} color={T.onBackground} />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.label, { color: T.muted }]}>{label}</Text>
                    <TextInput
                        value={value}
                        onChangeText={onChangeText}
                        placeholder={placeholder}
                        placeholderTextColor={T.muted}
                        style={[styles.input, { color: T.onBackground, minHeight: verticalScale(20 * numberOfLines) }]}
                        multiline
                        numberOfLines={numberOfLines}
                        textAlignVertical="top"
                    />
                </View>
            </View>
            {!!error && <Text style={[styles.error, { color: T.error }]}>{error}</Text>}
        </View>
    );
}

function FieldNumber({ T, label, value, onChangeText, placeholder, icon, rightText, error, last }) {
    return (
        <View style={{ borderBottomWidth: last ? 0 : 1, borderBottomColor: T.border }}>
            <View style={styles.row}>
                <View style={[styles.leftIcon, { backgroundColor: T.surface }]}>
                    <MaterialCommunityIcons name={icon} size={moderateScale(18)} color={T.onBackground} />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.label, { color: T.muted }]}>{label}</Text>
                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                        <TextInput
                            value={value}
                            onChangeText={onChangeText}
                            placeholder={placeholder}
                            placeholderTextColor={T.muted}
                            style={[styles.input, { color: T.onBackground, flex: 1 }]}
                            keyboardType="numeric"
                        />
                        {!!rightText && (
                            <Text style={{ color: T.muted, fontWeight: "800", fontSize: moderateScale(12), marginLeft: scale(8) }}>
                                {rightText}
                            </Text>
                        )}
                    </View>
                </View>
            </View>
            {!!error && <Text style={[styles.error, { color: T.error }]}>{error}</Text>}
        </View>
    );
}

function PickerRow({ T, label, valueLabel, onPress, icon, last }) {
    return (
        <TouchableOpacity
            onPress={onPress}
            activeOpacity={0.9}
            style={[
                styles.pickerRow,
                { borderBottomWidth: last ? 0 : 1, borderBottomColor: T.border },
            ]}
        >
            <View style={[styles.leftIcon, { backgroundColor: T.surface }]}>
                <MaterialCommunityIcons name={icon} size={moderateScale(18)} color={T.onBackground} />
            </View>
            <View style={{ flex: 1 }}>
                <Text style={[styles.label, { color: T.muted }]}>{label}</Text>
                <Text style={{ color: T.onBackground, fontWeight: "800", fontSize: moderateScale(13) }} numberOfLines={1}>
                    {valueLabel || "—"}
                </Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={moderateScale(20)} color={T.muted} />
        </TouchableOpacity>
    );
}

function PickerModal({ T, visible, title, options = [], value, onClose, onPick }) {
    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
            <View style={[styles.modalBackdrop, { backgroundColor: T.overlay }]}>
                <View style={[styles.modalCard, { backgroundColor: T.elevated, borderColor: T.border }]}>
                    <View style={[styles.modalHeader]}>
                        <Text style={{ color: T.onBackground, fontWeight: "800", fontSize: moderateScale(14) }}>{title}</Text>
                        <TouchableOpacity onPress={onClose} style={[styles.closeBtn, { backgroundColor: T.surface }]}>
                            <MaterialCommunityIcons name="close" size={moderateScale(16)} color={T.onBackground} />
                        </TouchableOpacity>
                    </View>
                    <FlatList
                        data={options}
                        keyExtractor={(i) => String(i.id)}
                        renderItem={({ item }) => {
                            const active = item.id === value;
                            return (
                                <TouchableOpacity
                                    onPress={() => onPick(item.id)}
                                    style={[
                                        styles.optionRow,
                                        { borderBottomColor: T.border, backgroundColor: active ? T.chipBg : T.elevated },
                                    ]}
                                >
                                    <Text style={{ color: T.onBackground, fontWeight: "800", flex: 1 }}>{item.label}</Text>
                                    {active ? <MaterialCommunityIcons name="check" size={moderateScale(18)} color={T.primary} /> : null}
                                </TouchableOpacity>
                            );
                        }}
                        ItemSeparatorComponent={() => <View style={{ height: 1, backgroundColor: T.border }} />}
                    />
                </View>
            </View>
        </Modal>
    );
}

function EditablePills({ T, items, onAdd, onRemove, addLabel, icon }) {
    return (
        <View style={{ paddingHorizontal: scale(10), paddingVertical: verticalScale(10), flexDirection: "row", flexWrap: "wrap" }}>
            {A(items).map((x, i) => (
                <View
                    key={i}
                    style={{
                        borderWidth: 1,
                        borderColor: T.border,
                        backgroundColor: T.surface,
                        paddingHorizontal: scale(10),
                        paddingVertical: verticalScale(8),
                        borderRadius: scale(20),
                        marginRight: scale(8),
                        marginBottom: verticalScale(8),
                        flexDirection: "row",
                        alignItems: "center",
                    }}
                >
                    <Text style={{ color: T.onBackground, fontWeight: "800", fontSize: moderateScale(12) }}>{x}</Text>
                    <TouchableOpacity onPress={() => onRemove?.(i)} style={{ marginLeft: scale(6) }}>
                        <MaterialCommunityIcons name="close-circle" size={moderateScale(16)} color={T.muted} />
                    </TouchableOpacity>
                </View>
            ))}

            <TouchableOpacity
                onPress={() => onAdd?.()}
                style={[
                    styles.chip,
                    { backgroundColor: T.chipBg, borderColor: T.border, flexDirection: "row", alignItems: "center" },
                ]}
            >
                <MaterialCommunityIcons name={icon} size={moderateScale(14)} color={T.chipText} />
                <Text style={{ marginLeft: scale(6), color: T.chipText, fontWeight: "800", fontSize: moderateScale(12) }}>
                    {addLabel}
                </Text>
            </TouchableOpacity>
        </View>
    );
}

function AttachmentGrid({ T, items = [], onAdd, onRemove }) {
    const GAP = scale(8);
    const TILE = (scale(400) - scale(0) - GAP * 2) / 3;

    return (
        <View style={{ flexDirection: "row", flexWrap: "wrap", marginHorizontal: -GAP }}>
            {A(items).map((m, idx) => (
                <View key={idx} style={{ width: TILE, marginHorizontal: GAP, marginTop: GAP }}>
                    <View
                        style={{
                            height: verticalScale(92),
                            borderRadius: scale(12),
                            overflow: "hidden",
                            borderWidth: 1,
                            borderColor: T.border,
                            backgroundColor: T.surface,
                        }}
                    >
                        <Image source={toImageSource(m) || { uri: "https://picsum.photos/200/120" }} style={{ width: "100%", height: "100%" }} />
                        <TouchableOpacity
                            onPress={() => onRemove?.(idx)}
                            style={{
                                position: "absolute",
                                top: scale(6),
                                right: scale(6),
                                width: scale(22),
                                height: scale(22),
                                borderRadius: scale(6),
                                backgroundColor: "#0009",
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            <MaterialCommunityIcons name="close" size={moderateScale(14)} color="#fff" />
                        </TouchableOpacity>
                    </View>
                </View>
            ))}

            <TouchableOpacity
                onPress={onAdd}
                style={{
                    width: TILE,
                    height: verticalScale(92),
                    marginHorizontal: GAP,
                    marginTop: GAP,
                    borderRadius: scale(12),
                    borderWidth: 1,
                    borderColor: T.border,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: T.surface,
                }}
            >
                <MaterialCommunityIcons name="paperclip" size={moderateScale(20)} color={T.onBackground} />
                <Text style={{ marginTop: verticalScale(4), color: T.muted, fontWeight: "700" }}>Add</Text>
            </TouchableOpacity>
        </View>
    );
}

/* ---------------------------------- styles --------------------------------- */
const styles = StyleSheet.create({
    header: {
        paddingHorizontal: scale(16),
        paddingVertical: verticalScale(10),
        borderBottomWidth: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    hBtn: {
        width: scale(36),
        height: scale(36),
        borderRadius: scale(10),
        alignItems: "center",
        justifyContent: "center",
    },
    hTitle: { fontSize: moderateScale(16), fontWeight: "800" },

    card: {
        borderRadius: scale(12),
        borderWidth: 1,
        overflow: "hidden",
    },

    row: {
        paddingHorizontal: scale(10),
        paddingVertical: verticalScale(10),
        flexDirection: "row",
        alignItems: "center",
    },
    label: { fontSize: moderateScale(11), fontWeight: "700" },
    input: { fontSize: moderateScale(13), fontWeight: "800", paddingVertical: 0, marginTop: verticalScale(2) },
    leftIcon: {
        width: scale(36),
        height: scale(36),
        borderRadius: scale(10),
        alignItems: "center",
        justifyContent: "center",
        marginRight: scale(10),
    },
    error: { marginLeft: scale(56), marginBottom: verticalScale(8), fontSize: moderateScale(11), fontWeight: "700" },

    pickerRow: {
        paddingHorizontal: scale(10),
        paddingVertical: verticalScale(12),
        flexDirection: "row",
        alignItems: "center",
    },

    chip: {
        paddingHorizontal: scale(10),
        paddingVertical: verticalScale(8),
        borderRadius: scale(20),
        borderWidth: 1,
        marginRight: scale(8),
        marginBottom: verticalScale(8),
    },

    primaryBtn: {
        height: verticalScale(44),
        borderRadius: scale(12),
        paddingHorizontal: scale(14),
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "row",
    },

    saveBar: {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        borderTopWidth: 1,
        paddingHorizontal: scale(16),
        paddingVertical: verticalScale(10),
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },

    /* Modal */
    modalBackdrop: {
        flex: 1,
        alignItems: "center",
        justifyContent: "flex-end",
    },
    modalCard: {
        width: "100%",
        maxHeight: "60%",
        borderTopLeftRadius: scale(18),
        borderTopRightRadius: scale(18),
        borderWidth: 1,
        overflow: "hidden",
    },
    modalHeader: {
        paddingHorizontal: scale(16),
        paddingVertical: verticalScale(12),
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    closeBtn: {
        width: scale(30),
        height: scale(30),
        borderRadius: scale(8),
        alignItems: "center",
        justifyContent: "center",
    },
    optionRow: {
        paddingHorizontal: scale(16),
        paddingVertical: verticalScale(14),
        flexDirection: "row",
        alignItems: "center",
    },
});
