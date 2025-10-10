import React, { useMemo, useState, useEffect } from "react";
import {
    SafeAreaView,
    View,
    Text,
    TextInput,
    TouchableOpacity,
    Image,
    ScrollView,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    StatusBar,
} from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { useTheme } from "../../../../Constant/theme";
import avatarPlaceholder from "../../../../Assets/Images/images.jpg";

const toImageSource = (val) => {
    if (!val) return null;
    if (typeof val === "number") return val;
    if (typeof val === "string") {
        if (val.startsWith("file://") || val.startsWith("content://")) return { uri: val };
        if (val.startsWith("/")) return { uri: `file://${val}` };
        return { uri: val };
    }
    return null;
};

const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
const phoneRx = /^[0-9+\s()-]{8,}$/;

export default function EditProfileScreen({ navigation, route }) {
    const { theme: T, themeName } = useTheme();

    const initialUser = route?.params?.user ?? {
        name: "Aarav Mehta",
        role: "Admin",
        email: "aarav.mehta@example.com",
        phone: "+91 98765 43210",
        avatar: avatarPlaceholder,
        about: "I manage property listings and support operations.",
        org: "University Living",
    };

    const [form, setForm] = useState(initialUser);
    const [errors, setErrors] = useState({});
    const [dirty, setDirty] = useState(false);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const sub = navigation?.addListener?.("beforeRemove", (e) => {
            if (!dirty) return;
            e.preventDefault();
            navigation.navigate("ConfirmSheet", {
                title: "Discard changes?",
                message: "Your unsaved edits will be lost.",
                confirmText: "Discard",
                cancelText: "Stay",
                danger: true,
                onConfirm: () => navigation.dispatch(e.data.action),
            });
        });
        return sub;
    }, [navigation, dirty]);

    const setVal = (key, val) => {
        setDirty(true);
        setForm((p) => ({ ...p, [key]: val }));
    };

    const validate = () => {
        const e = {};
        if (!form.name?.trim()) e.name = "Name is required";
        if (!emailRx.test(form.email || "")) e.email = "Enter a valid email";
        if (!phoneRx.test(form.phone || "")) e.phone = "Enter a valid phone";
        if (!form.role?.trim()) e.role = "Role is required";
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const canSave = useMemo(() => {
        const quick =
            form.name?.trim() &&
            emailRx.test(form.email || "") &&
            phoneRx.test(form.phone || "") &&
            form.role?.trim();
        return !!quick && dirty && !saving;
    }, [form, dirty, saving]);

    const onSave = async () => {
        if (!validate()) return;
        setSaving(true);
        setTimeout(() => {
            setSaving(false);
            setDirty(false);
            navigation?.goBack?.();
        }, 700);
    };

    const onPickAvatar = () => {

        const next =
            typeof form.avatar === "number"
                ? "https://i.pravatar.cc/200?img=15"
                : avatarPlaceholder;
        setVal("avatar", next);
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: T.background }}>
            <StatusBar
                barStyle={themeName === "dark" ? "light-content" : "dark-content"}
                backgroundColor={T.background}
            />
            <View style={[styles.header]}>
                <TouchableOpacity
                    style={[styles.iconBtn, { backgroundColor: T.accent }]}
                    onPress={() => navigation?.goBack?.()}
                >
                    <MaterialCommunityIcons name="arrow-left" size={moderateScale(20)} color={T.onPrimary} />
                </TouchableOpacity>

                <Text style={[styles.headerTitle, { color: T.onBackground }]}>Edit Profile</Text>

                <View style={{ width: scale(36) }} />
            </View>

            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === "ios" ? "padding" : undefined}
                keyboardVerticalOffset={Platform.OS === "ios" ? 12 : 0}
            >
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingHorizontal: scale(16), paddingBottom: verticalScale(100) }}
                >
                    <View style={[styles.card, { backgroundColor: T.elevated, borderColor: T.border, paddingVertical: verticalScale(16) }]}>
                        <View style={{ alignItems: "center" }}>
                            <View style={{ width: scale(96), height: scale(96) }}>
                                <Image
                                    source={toImageSource(form.avatar) || avatarPlaceholder}
                                    style={[styles.avatar]}
                                    resizeMode="cover"
                                />
                                {/* <TouchableOpacity style={[styles.camBtn, { backgroundColor: T.primary }]} onPress={onPickAvatar}>
                                    <MaterialCommunityIcons name="camera" size={moderateScale(16)} color={T.onPrimary} />
                                </TouchableOpacity> */}
                            </View>

                        </View>
                    </View>

                    <Section title="Basic information" T={T}>
                        <Field
                            T={T}
                            label="Full name"
                            value={form.name}
                            onChangeText={(t) => setVal("name", t)}
                            error={errors.name}
                            icon="account"
                            autoCapitalize="words"
                            returnKeyType="next"
                        />
                        <Field
                            T={T}
                            label="Role"
                            value={form.role}
                            onChangeText={(t) => setVal("role", t)}
                            error={errors.role}
                            icon="shield-account"
                            placeholder="Admin / Manager / Owner"
                        />
                        <Field
                            T={T}
                            label="Organization"
                            value={form.org}
                            onChangeText={(t) => setVal("org", t)}
                            icon="office-building-outline"
                            placeholder="Company / Team"
                            last
                        />
                    </Section>

                    <Section title="Contact" T={T}>
                        <Field
                            T={T}
                            label="Email"
                            value={form.email}
                            onChangeText={(t) => setVal("email", t)}
                            error={errors.email}
                            icon="email-outline"
                            keyboardType="email-address"
                            autoCapitalize="none"
                        />
                        <Field
                            T={T}
                            label="Phone"
                            value={form.phone}
                            onChangeText={(t) => setVal("phone", t)}
                            error={errors.phone}
                            icon="phone"
                            keyboardType="phone-pad"
                            last
                        />
                    </Section>

                    <Section title="About" T={T}>
                        <FieldMultiline
                            T={T}
                            label="Bio / About"
                            value={form.about}
                            onChangeText={(t) => setVal("about", t)}
                            icon="text-box-outline"
                            placeholder="Write a short bio that helps tenants and partners know you better."
                            numberOfLines={4}
                            last
                        />
                    </Section>
                    <View style={[styles.stickyBar, { backgroundColor: T.elevated, borderTopColor: T.border }]}>
                        <View style={{ flexDirection: "row", alignItems: "center" }}>
                            <View style={[styles.dot, { backgroundColor: dirty ? T.warning : T.success }]} />
                            <Text style={{ color: T.muted, fontWeight: "700" }}>
                                {dirty ? "Unsaved changes" : "All changes saved"}
                            </Text>
                        </View>

                        <TouchableOpacity
                            onPress={onSave}
                            disabled={!canSave}
                            style={[
                                styles.saveBtn,
                                { backgroundColor: canSave ? T.primary : T.disabled },
                            ]}
                            activeOpacity={0.9}
                        >
                            <MaterialCommunityIcons name={saving ? "loading" : "content-save"} size={moderateScale(16)} color={T.onPrimary} />
                            <Text style={[styles.saveTxt, { color: T.onPrimary }]}>
                                {saving ? "Saving…" : "Save"}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>


            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

function Section({ title, T, children }) {
    return (
        <View style={{ marginTop: verticalScale(12) }}>
            <Text style={{ color: T.onBackground, fontWeight: "800", fontSize: moderateScale(14), marginBottom: verticalScale(8) }}>
                {title}
            </Text>
            <View style={[styles.card, { backgroundColor: T.elevated, borderColor: T.border, paddingVertical: 0 }]}>
                {children}
            </View>
        </View>
    );
}

function Field({
    T,
    label,
    value,
    onChangeText,
    placeholder,
    icon,
    error,
    last = false,
    ...rest
}) {
    return (
        <View style={{ borderBottomWidth: last ? 0 : 1, borderBottomColor: T.border }}>
            <View style={[styles.fieldRow]}>
                <View style={[styles.leftIcon, { backgroundColor: T.surface }]}>
                    <MaterialCommunityIcons name={icon} size={moderateScale(18)} color={T.onBackground} />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.fieldLabel, { color: T.muted }]}>{label}</Text>
                    <TextInput
                        value={value}
                        onChangeText={onChangeText}
                        placeholder={placeholder}
                        placeholderTextColor={T.muted}
                        style={[styles.input, { color: T.onBackground }]}
                        {...rest}
                    />
                </View>
            </View>
            {!!error && <Text style={[styles.error, { color: T.error }]}>{error}</Text>}
        </View>
    );
}

function FieldMultiline({
    T,
    label,
    value,
    onChangeText,
    placeholder,
    icon,
    numberOfLines = 4,
    last = false,
}) {
    return (
        <View style={{ borderBottomWidth: last ? 0 : 1, borderBottomColor: T.border }}>
            <View style={[styles.fieldRow, { alignItems: "flex-start" }]}>
                <View style={[styles.leftIcon, { backgroundColor: T.surface, marginTop: verticalScale(12) }]}>
                    <MaterialCommunityIcons name={icon} size={moderateScale(18)} color={T.onBackground} />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.fieldLabel, { color: T.muted }]}>{label}</Text>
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
        </View>
    );
}

const styles = StyleSheet.create({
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

    avatar: {
        width: scale(96),
        height: scale(96),
        borderRadius: scale(24),
        borderWidth: 2,
        borderColor: "#00000010",
    },
    camBtn: {
        position: "absolute",
        right: scale(-4),
        bottom: scale(-4),
        width: scale(32),
        height: scale(32),
        borderRadius: scale(10),
        alignItems: "center",
        justifyContent: "center",
        elevation: 3,
    },

    hint: { fontSize: moderateScale(11) },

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
    input: { fontSize: moderateScale(13), fontWeight: "700", paddingVertical: 0, marginTop: verticalScale(2) },

    error: { marginLeft: scale(56), marginBottom: verticalScale(8), fontSize: moderateScale(11), fontWeight: "700" },

    stickyBar: {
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
    dot: { width: scale(10), height: scale(10), borderRadius: 5, marginRight: scale(8) },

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
