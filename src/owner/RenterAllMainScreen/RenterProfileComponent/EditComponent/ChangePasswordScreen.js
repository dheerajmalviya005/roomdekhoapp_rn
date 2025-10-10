import React, { useMemo, useState } from "react";
import {
    SafeAreaView,
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    StatusBar,
} from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { useTheme } from "../../../../Constant/theme";

const scorePassword = (pwd = "") => {
    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[a-z]/.test(pwd)) score++;
    if (/\d/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    return Math.min(score, 5);
};

const strengthLabel = (n) => ["Very weak", "Weak", "Okay", "Good", "Strong"][Math.max(0, n - 1)] || "Very weak";

export default function ChangePasswordScreen({ navigation }) {
    const { theme: T, themeName } = useTheme();

    const [current, setCurrent] = useState("");
    const [next, setNext] = useState("");
    const [confirm, setConfirm] = useState("");

    const [showCur, setShowCur] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showCon, setShowCon] = useState(false);

    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors] = useState({});

    const score = useMemo(() => scorePassword(next), [next]);
    const canSubmit = useMemo(() => {
        const base =
            current.trim().length > 0 &&
            next.trim().length >= 8 &&
            confirm.trim().length > 0 &&
            next === confirm &&
            score >= 3;
        return base && !submitting;
    }, [current, next, confirm, score, submitting]);

    const validate = () => {
        const e = {};
        if (!current.trim()) e.current = "Enter your current password";
        if (next.length < 8) e.next = "Minimum 8 characters";
        if (next && next === current) e.next = "New password must be different";
        if (next && confirm && next !== confirm) e.confirm = "Passwords do not match";
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const onSubmit = async () => {
        if (!validate()) return;
        setSubmitting(true);
        setTimeout(() => {
            setSubmitting(false);
            navigation?.goBack?.();
        }, 700);
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: T.background }}>
            <StatusBar
                barStyle={themeName === "dark" ? "light-content" : "dark-content"}
                backgroundColor={T.background}
            />

            <View style={s.header}>
                <TouchableOpacity
                    style={[s.iconBtn, { backgroundColor: T.accent }]}
                    onPress={() => navigation?.goBack?.()}
                >
                    <MaterialCommunityIcons name="arrow-left" size={moderateScale(20)} color={T.onPrimary} />
                </TouchableOpacity>

                <Text style={[s.headerTitle, { color: T.onBackground }]}>Change password</Text>

                <View style={{ width: scale(36) }} />
            </View>

            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === "ios" ? "padding" : undefined}
                keyboardVerticalOffset={Platform.OS === "ios" ? 12 : 0}
            >
                <View style={{ paddingHorizontal: scale(16), paddingBottom: verticalScale(140) }}>
                    <View style={[s.card, { backgroundColor: T.elevated, borderColor: T.border,marginTop:70 }]}>
                        <FieldPassword
                            T={T}
                            label="Current password"
                            value={current}
                            onChangeText={setCurrent}
                            placeholder="Enter current password"
                            visible={showCur}
                            setVisible={setShowCur}
                            error={errors.current}
                            icon="lock-outline"
                        />

                        <FieldPassword
                            T={T}
                            label="New password"
                            value={next}
                            onChangeText={setNext}
                            placeholder="Minimum 8 characters"
                            visible={showNew}
                            setVisible={setShowNew}
                            error={errors.next}
                            icon="shield-lock-outline"
                        />

                        <StrengthMeter T={T} score={score} />

                        <ReqRow T={T} ok={next.length >= 8} label="At least 8 characters" />
                        <ReqRow T={T} ok={/[A-Z]/.test(next)} label="One uppercase letter (A–Z)" />
                        <ReqRow T={T} ok={/[a-z]/.test(next)} label="One lowercase letter (a–z)" />
                        <ReqRow T={T} ok={/\d/.test(next)} label="One number (0–9)" />
                        <ReqRow T={T} ok={/[^A-Za-z0-9]/.test(next)} label="One special character (!@#$…)" />

                        <FieldPassword
                            T={T}
                            label="Confirm new password"
                            value={confirm}
                            onChangeText={setConfirm}
                            placeholder="Re-enter new password"
                            visible={showCon}
                            setVisible={setShowCon}
                            error={errors.confirm}
                            icon="lock-check-outline"
                            last
                        />
                    </View>
                    <View style={[s.stickyBar, { backgroundColor: T.elevated, borderTopColor: T.border }]}>

                        <TouchableOpacity
                            onPress={onSubmit}
                            disabled={!canSubmit}
                            style={[
                                s.saveBtn,
                                { backgroundColor: canSubmit ? T.primary : T.accent },
                            ]}
                            activeOpacity={0.9}
                        >
                            <MaterialCommunityIcons name={submitting ? "loading" : "content-save"} size={moderateScale(16)} color={T.onPrimary} />
                            <Text style={[s.saveTxt, { color: T.onPrimary }]}>{submitting ? "Updating…" : "Update"}</Text>
                        </TouchableOpacity>
                    </View>
                </View>


            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

function FieldPassword({
    T,
    label,
    value,
    onChangeText,
    placeholder,
    icon = "lock-outline",
    error,
    visible,
    setVisible,
    last = false,
}) {
    return (
        <View style={{ borderBottomWidth: last ? 0 : 1, borderBottomColor: T.border }}>
            <View style={s.fieldRow}>
                <View style={[s.leftIcon, { backgroundColor: T.surface }]}>
                    <MaterialCommunityIcons name={icon} size={moderateScale(18)} color={T.onBackground} />
                </View>

                <View style={{ flex: 1 }}>
                    <Text style={[s.fieldLabel, { color: T.muted }]}>{label}</Text>
                    <View style={s.inputRow}>
                        <TextInput
                            value={value}
                            onChangeText={onChangeText}
                            placeholder={placeholder}
                            placeholderTextColor={T.muted}
                            style={[s.input, { color: T.onBackground }]}
                            secureTextEntry={!visible}
                            autoCapitalize="none"
                        />
                        <TouchableOpacity onPress={() => setVisible(!visible)} style={s.eyeBtn}>
                            <MaterialCommunityIcons
                                name={visible ? "eye-off-outline" : "eye-outline"}
                                size={moderateScale(18)}
                                color={T.muted}
                            />
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
            {!!error && <Text style={[s.error, { color: T.error }]}>{error}</Text>}
        </View>
    );
}

function StrengthMeter({ T, score }) {
    const total = 5;
    const bars = new Array(total).fill(0).map((_, i) => i < score);
    const label = strengthLabel(score);
    const tone =
        score >= 5 ? T.success :
            score >= 4 ? T.info :
                score >= 3 ? T.warning : T.error;

    return (
        <View style={{ marginTop: verticalScale(6), marginBottom: verticalScale(8) }}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
                {bars.map((on, i) => (
                    <View
                        key={i}
                        style={{
                            height: verticalScale(6),
                            flex: 1,
                            marginRight: i === total - 1 ? 0 : scale(6),
                            backgroundColor: on ? tone : T.disabled,
                            borderRadius: scale(4),
                        }}
                    />
                ))}
            </View>
            <Text style={{ marginTop: verticalScale(6), color: T.muted, fontWeight: "700" }}>
                Strength: <Text style={{ color: tone }}>{label}</Text>
            </Text>
        </View>
    );
}

function ReqRow({ T, ok, label }) {
    return (
        <View style={{ flexDirection: "row", alignItems: "center", marginTop: verticalScale(6) }}>
            <MaterialCommunityIcons
                name={ok ? "check-circle" : "checkbox-blank-circle-outline"}
                size={moderateScale(14)}
                color={ok ? T.success : T.muted}
            />
            <Text style={{ marginLeft: scale(8), color: ok ? T.onBackground : T.muted, fontWeight: "700" }}>
                {label}
            </Text>
        </View>
    );
}

const s = StyleSheet.create({
    header: {
        paddingHorizontal: scale(16),
        paddingVertical: verticalScale(10),
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    iconBtn: {
        width: scale(36),
        height: scale(36),
        borderRadius: scale(10),
        alignItems: "center",
        justifyContent: "center",
    },
    headerTitle: { fontSize: moderateScale(16), fontWeight: "800" },

    card: {
        borderRadius: scale(12),
        borderWidth: 1,
        padding: scale(12),
        marginTop: verticalScale(10),
    },

    fieldRow: {
        paddingHorizontal: scale(10),
        paddingVertical: verticalScale(10),
        flexDirection: "row",
        alignItems: "center",
    },
    leftIcon: {
        width: scale(36),
        height: scale(36),
        borderRadius: scale(10),
        alignItems: "center",
        justifyContent: "center",
        marginRight: scale(10),
    },
    fieldLabel: { fontSize: moderateScale(11), fontWeight: "700" },

    inputRow: { flexDirection: "row", alignItems: "center" },
    input: { flex: 1, fontSize: moderateScale(13), fontWeight: "700", paddingVertical: 0, marginTop: verticalScale(2) },
    eyeBtn: { padding: scale(6), marginLeft: scale(6) },

    error: { marginLeft: scale(56), marginBottom: verticalScale(8), fontSize: moderateScale(11), fontWeight: "700" },

    stickyBar: {
        position: "absolute",
        left: 0, right: 0, bottom: 0,
        borderTopWidth: 1,
        paddingHorizontal: scale(16),
        paddingVertical: verticalScale(10),
        flexDirection: "column",
        alignItems: "stretch",
        justifyContent: "center",
    },
    saveBtn: {
        height: verticalScale(44),
        borderRadius: scale(12),
        paddingHorizontal: scale(14),
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "row",
    },
    saveTxt: { marginLeft: scale(8), fontWeight: "800", fontSize: moderateScale(12) },
});
