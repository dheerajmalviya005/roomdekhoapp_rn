import React, { useMemo, useState, useEffect } from "react";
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
} from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { useTheme } from "../../../../Constant/theme";

const A = (x) => (Array.isArray(x) ? x : []);
const required = (v) => !!String(v || "").trim();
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

const MIN_DESC = 12;

const CATEGORIES = [
    { id: "listing", label: "Listing" },
    { id: "payments", label: "Payments" },
    { id: "tenant", label: "Tenant" },
    { id: "maintenance", label: "Maintenance" },
    { id: "verification", label: "Verification" },
    { id: "other", label: "Other" },
];

const PRIORITY = [
    { id: "low", label: "Low", icon: "arrow-down" },
    { id: "medium", label: "Medium", icon: "minus" },
    { id: "high", label: "High", icon: "arrow-up" },
    { id: "urgent", label: "Urgent", icon: "alert-decagram-outline" },
];

const ASSIGNEES = [
    { id: "me", label: "Assign to me" },
    { id: "ops1", label: "Ops • Priya" },
    { id: "ops2", label: "Ops • Karan" },
    { id: "sup1", label: "Support • Ishita" },
];

const TAGS = ["billing", "media", "verification", "move-in", "refund", "KYC", "maintenance", "PG"];

export default function CreateTicketScreen({ navigation, route }) {
    const { theme: T, themeName } = useTheme();

    const [form, setForm] = useState({
        subject: "",
        description: "",
        category: "listing",
        priority: "medium",
        assignee: "me",
        referenceId: "",
        tags: [],
        attachments: [],
        watchers: ["ops1@ul.in", "ops2@ul.in"],
    });

    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);

    const [picker, setPicker] = useState({ open: false, type: null });

    useEffect(() => {
        const pf = route?.params?.prefill;
        if (pf) {
            setForm((p) => ({
                ...p,
                ...pf,
                tags: A(pf.tags ?? p.tags),
                attachments: A(pf.attachments ?? p.attachments),
                watchers: A(pf.watchers ?? p.watchers),
            }));
        }
    }, [route?.params?.prefill]);

    const setVal = (k, v) => setForm((p) => ({ ...p, [k]: v }));

    const toggleTag = (tag) => {
        setForm((p) => {
            const on = p.tags.includes(tag);
            return { ...p, tags: on ? p.tags.filter((t) => t !== tag) : [...p.tags, tag] };
        });
    };

    const validate = () => {
        const e = {};
        if (!required(form.subject)) e.subject = "Subject is required";
        if (!required(form.description) || form.description.trim().length < MIN_DESC) {
            e.description = `Add a bit more detail (min ${MIN_DESC} chars)`;
        }
        if (!required(form.category)) e.category = "Pick a category";
        if (!required(form.priority)) e.priority = "Pick a priority";
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const canSubmit = useMemo(
        () =>
            required(form.subject) &&
            required(form.description) &&
            form.description.trim().length >= MIN_DESC &&
            required(form.category) &&
            required(form.priority) &&
            !submitting,
        [form, submitting]
    );

    const onSubmit = () => {
        if (!validate()) return;
        setSubmitting(true);
        setTimeout(() => {
            setSubmitting(false);
            navigation?.goBack?.();
        }, 700);
    };

    const pickFrom = (type) => setPicker({ open: true, type });
    const onPick = (value) => {
        if (picker.type === "category") setVal("category", value);
        if (picker.type === "assignee") setVal("assignee", value);
        setPicker({ open: false, type: null });
    };

    const addAttachment = () => {
        const random = Math.floor(Math.random() * 1000);
        setVal("attachments", [
            ...A(form.attachments),
            { uri: `https://picsum.photos/600/400?random=${random}`, type: "image/jpeg" },
        ]);
    };

    const removeAttachment = (idx) => {
        setVal("attachments", A(form.attachments).filter((_, i) => i !== idx));
    };

    const prioTone = (id) =>
        id === "urgent" ? T.error : id === "high" ? T.warning : id === "medium" ? T.info : T.muted;

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: T.background }}>
            <StatusBar
                barStyle={themeName === "dark" ? "light-content" : "dark-content"}
                backgroundColor={T.background}
            />

            <View style={[styles.headerWrap, { borderBottomColor: T.border, backgroundColor: T.elevated }]}>
                <TouchableOpacity style={[styles.hIcon, { backgroundColor: T.surface }]} onPress={() => navigation?.goBack?.()}>
                    <MaterialCommunityIcons name="arrow-left" size={moderateScale(18)} color={T.onBackground} />
                </TouchableOpacity>

                <View style={{ alignItems: "center" }}>
                    <Text style={[styles.title, { color: T.onBackground }]}>New Support Ticket</Text>
                    <Text style={{ color: T.muted, fontWeight: "700", fontSize: moderateScale(11) }}>
                        Please fill the details below
                    </Text>
                </View>

                <TouchableOpacity style={[styles.hIcon, { backgroundColor: T.surface }]} onPress={onSubmit} disabled={!canSubmit}>
                    <MaterialCommunityIcons
                        name={submitting ? "loading" : "send"}
                        size={moderateScale(18)}
                        color={canSubmit ? T.onBackground : T.disabled}
                    />
                </TouchableOpacity>
            </View>

            <View style={[styles.progress, { backgroundColor: T.surface }]}>
                {["Details", "Routing", "Extras"].map((lbl, i) => {
                    const done =
                        (i === 0 && required(form.subject) && form.description.trim().length >= MIN_DESC) ||
                        (i === 1 && required(form.category) && required(form.priority)) ||
                        (i === 2 && true);
                    return (
                        <View key={lbl} style={styles.pStep}>
                            <View
                                style={[
                                    styles.pDot,
                                    { backgroundColor: done ? T.primary : T.disabled, borderColor: T.border },
                                ]}
                            />
                            <Text style={{ marginTop: 4, fontSize: moderateScale(10), fontWeight: "800", color: T.muted }}>{lbl}</Text>
                        </View>
                    );
                })}
            </View>

            <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingHorizontal: scale(16), paddingBottom: verticalScale(120) }}
                >
                    <Section T={T} title="Details">
                        <FloatingField
                            T={T}
                            label="Subject"
                            value={form.subject}
                            onChangeText={(t) => setVal("subject", t)}
                            placeholder="Short summary (e.g. Refund request for L-219)"
                            icon="subtitles-outline"
                            error={errors.subject}
                        />
                        <Divider T={T} />
                        <FloatingMultiline
                            T={T}
                            label="Description"
                            value={form.description}
                            onChangeText={(t) => setVal("description", t)}
                            placeholder="Explain the issue with steps, context, and expected result…"
                            icon="text-box-outline"
                            numberOfLines={5}
                            error={errors.description}
                            counter={`${Math.max(0, form.description.trim().length)}/${MIN_DESC}+`}
                        />
                    </Section>

                    <Section T={T} title="Routing">
                        <PickerRow
                            T={T}
                            label="Category"
                            valueLabel={(A(CATEGORIES).find((x) => x.id === form.category) || {}).label || "—"}
                            onPress={() => pickFrom("category")}
                            icon="shape-outline"
                        />
                        <Divider T={T} />
                        <View style={{ padding: scale(10) }}>
                            <Text style={{ color: T.muted, fontWeight: "700", fontSize: moderateScale(11) }}>Priority</Text>
                            <View style={[styles.segment, { backgroundColor: T.surface, borderColor: T.border }]}>
                                {A(PRIORITY).map((p) => {
                                    const on = p.id === form.priority;
                                    return (
                                        <TouchableOpacity
                                            key={p.id}
                                            style={[
                                                styles.segmentItem,
                                                on && { backgroundColor: prioTone(p.id) + "22", borderColor: prioTone(p.id) },
                                                !on && { borderColor: "transparent" },
                                            ]}
                                            onPress={() => setVal("priority", p.id)}
                                        >
                                            <MaterialCommunityIcons
                                                name={p.icon}
                                                size={moderateScale(14)}
                                                color={on ? prioTone(p.id) : T.chipText}
                                            />
                                            <Text
                                                style={{
                                                    marginLeft: scale(6),
                                                    fontWeight: "800",
                                                    fontSize: moderateScale(12),
                                                    color: on ? prioTone(p.id) : T.chipText,
                                                }}
                                            >
                                                {p.label}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                            {!!errors.priority && <Text style={[styles.err, { color: T.error }]}>{errors.priority}</Text>}
                        </View>
                        <Divider T={T} />
                        <PickerRow
                            T={T}
                            label="Assignee"
                            valueLabel={(A(ASSIGNEES).find((x) => x.id === form.assignee) || {}).label || "—"}
                            onPress={() => pickFrom("assignee")}
                            icon="account-cog-outline"
                        />
                    </Section>

                    <Section T={T} title="Extras">
                        <FloatingField
                            T={T}
                            label="Listing / Tenant ID"
                            value={form.referenceId}
                            onChangeText={(t) => setVal("referenceId", t)}
                            placeholder="e.g. L-219 / T-88019"
                            icon="identifier"
                        />
                        <Divider T={T} />
                        <View style={{ paddingHorizontal: scale(10), paddingVertical: verticalScale(10) }}>
                            <Text style={{ color: T.muted, fontWeight: "700", fontSize: moderateScale(11), marginBottom: verticalScale(6) }}>
                                Tags
                            </Text>
                            <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                                {A(TAGS).map((tag) => {
                                    const on = form.tags.includes(tag);
                                    return (
                                        <TouchableOpacity
                                            key={tag}
                                            onPress={() => toggleTag(tag)}
                                            style={[
                                                styles.chip,
                                                on
                                                    ? { backgroundColor: T.primary, borderColor: T.primary }
                                                    : { backgroundColor: T.chipBg, borderColor: T.border },
                                            ]}
                                        >
                                            <Text style={{ color: on ? T.onPrimary : T.chipText, fontWeight: "800", fontSize: moderateScale(12) }}>
                                                {tag}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        </View>
                        <Divider T={T} />
                        <View style={{ paddingHorizontal: scale(10), paddingBottom: verticalScale(10) }}>
                            <AttachmentGrid T={T} items={A(form.attachments)} onAdd={addAttachment} onRemove={removeAttachment} />
                            <Text style={{ color: T.muted, marginTop: verticalScale(6), fontWeight: "700" }}>
                                Add screenshots, images, short videos, or PDFs (max ~25MB each).
                            </Text>
                        </View>
                    </Section>

                    <View style={{ height: verticalScale(12) }} />
                </ScrollView>
            </KeyboardAvoidingView>

            <View style={[styles.sticky, { backgroundColor: T.elevated, borderTopColor: T.border }]}>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <MaterialCommunityIcons
                        name={canSubmit ? "check-circle" : "shield-alert-outline"}
                        size={moderateScale(16)}
                        color={canSubmit ? T.success : T.warning}
                    />
                    <Text style={{ marginLeft: scale(8), color: T.muted, fontWeight: "700" }}>
                        {canSubmit ? "Ready to create ticket" : "Fill required fields to proceed"}
                    </Text>
                </View>
                <TouchableOpacity
                    onPress={onSubmit}
                    disabled={!canSubmit}
                    style={[styles.primaryBtn, { backgroundColor: canSubmit ? T.primary : T.disabled }]}
                >
                    <MaterialCommunityIcons name={submitting ? "loading" : "send"} size={moderateScale(16)} color={T.onPrimary} />
                    <Text style={{ marginLeft: scale(8), color: T.onPrimary, fontWeight: "800", fontSize: moderateScale(12) }}>
                        {submitting ? "Creating…" : "Create ticket"}
                    </Text>
                </TouchableOpacity>
            </View>

            <PickerModal
                T={T}
                visible={picker.open && picker.type === "category"}
                title="Select category"
                options={A(CATEGORIES)}
                value={form.category}
                onClose={() => setPicker({ open: false, type: null })}
                onPick={onPick}
            />
            <PickerModal
                T={T}
                visible={picker.open && picker.type === "assignee"}
                title="Select assignee"
                options={A(ASSIGNEES)}
                value={form.assignee}
                onClose={() => setPicker({ open: false, type: null })}
                onPick={onPick}
            />
        </SafeAreaView>
    );
}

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

function FloatingField({ T, label, value, onChangeText, placeholder, icon, error }) {
    return (
        <View style={{ paddingHorizontal: scale(10), paddingVertical: verticalScale(10) }}>
            <Text style={{ color: T.muted, fontWeight: "700", fontSize: moderateScale(11), marginBottom: verticalScale(6) }}>{label}</Text>
            <View
                style={{
                    borderWidth: 1,
                    borderColor: error ? T.error : T.border,
                    borderRadius: scale(12),
                    backgroundColor: T.surface,
                    paddingHorizontal: scale(10),
                    height: verticalScale(46),
                    flexDirection: "row",
                    alignItems: "center",
                }}
            >
                <MaterialCommunityIcons name={icon} size={moderateScale(18)} color={T.onBackground} />
                <TextInput
                    value={value}
                    onChangeText={onChangeText}
                    placeholder={placeholder}
                    placeholderTextColor={T.muted}
                    style={{ flex: 1, marginLeft: scale(8), color: T.onBackground, fontWeight: "800", fontSize: moderateScale(13) }}
                />
            </View>
            {!!error && <Text style={[styles.err, { color: T.error }]}>{error}</Text>}
        </View>
    );
}

function FloatingMultiline({
    T,
    label,
    value,
    onChangeText,
    placeholder,
    icon,
    numberOfLines = 4,
    error,
    counter,
}) {
    return (
        <View style={{ paddingHorizontal: scale(10), paddingVertical: verticalScale(10) }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: verticalScale(6) }}>
                <Text style={{ color: T.muted, fontWeight: "700", fontSize: moderateScale(11) }}>{label}</Text>
                {!!counter && <Text style={{ color: T.muted, fontWeight: "700", fontSize: moderateScale(11) }}>{counter}</Text>}
            </View>
            <View
                style={{
                    borderWidth: 1,
                    borderColor: error ? T.error : T.border,
                    borderRadius: scale(12),
                    backgroundColor: T.surface,
                    paddingHorizontal: scale(10),
                    paddingVertical: verticalScale(8),
                    flexDirection: "row",
                    alignItems: "flex-start",
                }}
            >
                <MaterialCommunityIcons name={icon} size={moderateScale(18)} color={T.onBackground} style={{ marginTop: verticalScale(2) }} />
                <TextInput
                    value={value}
                    onChangeText={onChangeText}
                    placeholder={placeholder}
                    placeholderTextColor={T.muted}
                    style={{
                        flex: 1,
                        marginLeft: scale(8),
                        color: T.onBackground,
                        fontWeight: "700",
                        fontSize: moderateScale(13),
                        minHeight: verticalScale(20 * numberOfLines),
                    }}
                    multiline
                    numberOfLines={numberOfLines}
                    textAlignVertical="top"
                />
            </View>
            {!!error && <Text style={[styles.err, { color: T.error }]}>{error}</Text>}
        </View>
    );
}

function PickerRow({ T, label, valueLabel, onPress, icon }) {
    return (
        <TouchableOpacity onPress={onPress} activeOpacity={0.9} style={{ paddingHorizontal: scale(10), paddingVertical: verticalScale(10) }}>
            <Text style={{ color: T.muted, fontWeight: "700", fontSize: moderateScale(11), marginBottom: verticalScale(6) }}>{label}</Text>
            <View
                style={{
                    borderWidth: 1,
                    borderColor: T.border,
                    borderRadius: scale(12),
                    backgroundColor: T.surface,
                    paddingHorizontal: scale(10),
                    height: verticalScale(46),
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                }}
            >
                <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
                    <MaterialCommunityIcons name={icon} size={moderateScale(18)} color={T.onBackground} />
                    <Text style={{ marginLeft: scale(8), color: T.onBackground, fontWeight: "800", fontSize: moderateScale(13), flex: 1 }} numberOfLines={1}>
                        {valueLabel || "—"}
                    </Text>
                </View>
                <MaterialCommunityIcons name="chevron-right" size={moderateScale(20)} color={T.muted} />
            </View>
        </TouchableOpacity>
    );
}

function PickerModal({ T, visible, title, options = [], value, onClose, onPick }) {
    const list = A(options);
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
                        data={list}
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

function AttachmentGrid({ T, items = [], onAdd, onRemove }) {
    const GAP = scale(8);
    const TILE = (scale(360) - scale(16) - GAP * 2) / 3;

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
                        {m?.type?.startsWith?.("video") ? (
                            <>
                                <Image
                                    source={toImageSource(m.thumbnail) || toImageSource(m) || { uri: "https://picsum.photos/200/120" }}
                                    style={{ width: "100%", height: "100%" }}
                                />
                                <View
                                    style={{
                                        position: "absolute",
                                        right: scale(6),
                                        bottom: scale(6),
                                        backgroundColor: "#0008",
                                        borderRadius: scale(8),
                                        paddingHorizontal: scale(6),
                                        paddingVertical: verticalScale(2),
                                        flexDirection: "row",
                                        alignItems: "center",
                                    }}
                                >
                                    <MaterialCommunityIcons name="play" size={moderateScale(12)} color="#fff" />
                                    <Text style={{ color: "#fff", fontSize: moderateScale(10), fontWeight: "800", marginLeft: scale(4) }}>
                                        Video
                                    </Text>
                                </View>
                            </>
                        ) : (
                            <Image source={toImageSource(m) || { uri: "https://picsum.photos/200/120" }} style={{ width: "100%", height: "100%" }} />
                        )}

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

const styles = StyleSheet.create({
    headerWrap: {
        paddingHorizontal: scale(16),
        paddingVertical: verticalScale(10),
        borderBottomWidth: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    hIcon: {
        width: scale(36),
        height: scale(36),
        borderRadius: scale(10),
        alignItems: "center",
        justifyContent: "center",
    },
    title: { fontSize: moderateScale(16), fontWeight: "800" },

    progress: {
        flexDirection: "row",
        justifyContent: "space-around",
        paddingVertical: verticalScale(8),
    },
    pStep: { alignItems: "center" },
    pDot: {
        width: scale(16),
        height: scale(16),
        borderRadius: scale(8),
        borderWidth: 1,
    },

    card: {
        borderRadius: scale(12),
        borderWidth: 1,
        overflow: "hidden",
    },

    segment: {
        marginTop: verticalScale(8),
        borderWidth: 1,
        borderRadius: scale(12),
        padding: scale(6),
        flexDirection: "row",
        justifyContent: "space-between",
    },
    segmentItem: {
        flex: 1,
        height: verticalScale(36),
        borderRadius: scale(8),
        borderWidth: 1,
        marginHorizontal: scale(4),
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "row",
    },

    chip: {
        paddingHorizontal: scale(10),
        paddingVertical: verticalScale(8),
        borderRadius: scale(20),
        borderWidth: 1,
        marginRight: scale(8),
        marginBottom: verticalScale(8),
    },

    sticky: {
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
    primaryBtn: {
        height: verticalScale(44),
        borderRadius: scale(12),
        paddingHorizontal: scale(14),
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "row",
    },

    /* modal */
    modalBackdrop: { flex: 1, alignItems: "center", justifyContent: "flex-end" },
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

    err: { marginTop: verticalScale(6), marginLeft: scale(10), fontWeight: "700", fontSize: moderateScale(11) },
});
