import React, { useEffect, useRef, useState } from "react";
import {
    SafeAreaView,
    StatusBar,
    View,
    Text,
    TextInput,
    Pressable,
    StyleSheet,
    Platform,
    KeyboardAvoidingView,
    Animated,
    Easing,
    ScrollView
} from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { useTheme } from "../Constant/theme";
import { registerUser } from "../services/authService";

function BouncyCheckbox({ checked, onToggle, T, label }) {
    const scaleA = useRef(new Animated.Value(checked ? 1 : 0)).current;
    useEffect(() => {
        Animated.spring(scaleA, { toValue: checked ? 1 : 0, useNativeDriver: true, friction: 6, tension: 120 }).start();
    }, [checked]);
    const s = scaleA.interpolate({ inputRange: [0, 1], outputRange: [0.01, 1] });

    return (
        <Pressable onPress={onToggle} hitSlop={6} style={stylesRow.checkWrap}>
            <View
                style={[
                    stylesRow.checkbox,
                    { borderColor: T.border, backgroundColor: T.elevated },
                    checked && { backgroundColor: T.primary, borderColor: T.primary },
                ]}
            >
                <Animated.View style={{ transform: [{ scale: s }] }}>
                    {checked ? <MaterialCommunityIcons name="check-bold" size={moderateScale(12)} color={T.onPrimary} /> : null}
                </Animated.View>
            </View>
            {label ? <Text style={[stylesRow.rememberText, { color: T.onBackground }]}>{label}</Text> : null}
        </Pressable>
    );
}

export default function SignUpAuthentication({ navigation }) {
    const { theme: T, themeName } = useTheme();

    const [userName, setUserName] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [pass, setPass] = useState("");
    const [confirm, setConfirm] = useState("");
    // add with other useState hooks
    const [nameError, setNameError] = useState("");
    const [phoneError, setPhoneError] = useState("");
    const [emailError, setEmailError] = useState("");
    const [passError, setPassError] = useState("");
    const [confirmError, setConfirmError] = useState("");
    const [roleError, setRoleError] = useState("");
    const [termsError, setTermsError] = useState("");

    const [showPass, setShowPass] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [accept, setAccept] = useState(true);
    const ROLES = ["TENANT (Renter)", "OWNER"];

    const [role, setRole] = useState("");
    const [roleOpen, setRoleOpen] = useState(false);

    const roleFocus = useRef(new Animated.Value(0)).current;
    const onRoleFocus = () => Animated.timing(roleFocus, { toValue: 1, duration: 220, useNativeDriver: false }).start();
    const onRoleBlur = () => Animated.timing(roleFocus, { toValue: 0, duration: 220, useNativeDriver: false }).start();

    const roleUnderline = roleFocus.interpolate({ inputRange: [0, 1], outputRange: [T.border, T.primary] });
    const validate = () => {
        setNameError("");
        setPhoneError("");
        setEmailError("");
        setPassError("");
        setConfirmError("");
        setRoleError("");
        setTermsError("");

        let ok = true;

        if (!userName.trim()) { setNameError("Name is required"); ok = false; }
        if (!phone.trim()) { setPhoneError("Phone is required"); ok = false; }
        if (!email.trim()) { setEmailError("Email is required"); ok = false; }
        else if (!/^\S+@\S+\.\S+$/.test(email.trim())) { setEmailError("Enter a valid email"); ok = false; }

        if (!pass.trim()) { setPassError("Password is required"); ok = false; }
        else if (pass.length < 6) { setPassError("Minimum 6 characters"); ok = false; }

        if (!confirm.trim()) { setConfirmError("Please confirm password"); ok = false; }
        else if (confirm !== pass) { setConfirmError("Passwords do not match"); ok = false; }

        if (!role) { setRoleError("Please select a role"); ok = false; }

        if (!accept) { setTermsError("Please accept Terms & Privacy"); ok = false; }

        return ok;
    };

    const nullIfEmpty = (v) => {
        if (v === undefined || v === null) return null;
        const s = String(v).trim();
        return s.length === 0 ? null : s;
    };

    const normalizeRole = (label) => {
        if (!label) return null;
        const L = label.toUpperCase();
        if (L.includes("OWNER")) return "OWNER";
        if (L.startsWith("TENANT")) return "TENANT";
        return null;
    };

 

    // entrance anims
    const heroY = useRef(new Animated.Value(-40)).current;
    const heroScale = useRef(new Animated.Value(0.9)).current;
    const cardY = useRef(new Animated.Value(40)).current;
    const cardOp = useRef(new Animated.Value(0)).current;
    const socialX = useRef(new Animated.Value(40)).current;
    const bgPulse = useRef(new Animated.Value(0)).current;

    // focus underline anims
    const nameFocus = useRef(new Animated.Value(0)).current;
    const phoneFocus = useRef(new Animated.Value(0)).current;
    const emailFocus = useRef(new Animated.Value(0)).current;
    const passFocus = useRef(new Animated.Value(0)).current;
    const confirmFocus = useRef(new Animated.Value(0)).current;

    // button fill
    const btnFill = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.sequence([
            Animated.parallel([
                Animated.timing(heroY, { toValue: 0, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
                Animated.spring(heroScale, { toValue: 1, useNativeDriver: true, friction: 6 }),
            ]),
            Animated.parallel([
                Animated.timing(cardY, { toValue: 0, duration: 550, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
                Animated.timing(cardOp, { toValue: 1, duration: 550, useNativeDriver: true }),
            ]),
            Animated.timing(socialX, { toValue: 0, duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        ]).start();

        Animated.loop(
            Animated.sequence([
                Animated.timing(bgPulse, { toValue: 1, duration: 2500, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
                Animated.timing(bgPulse, { toValue: 0, duration: 2500, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
            ])
        ).start();
    }, []);

    const onFocus = (v) => Animated.timing(v, { toValue: 1, duration: 220, useNativeDriver: false }).start();
    const onBlur = (v) => Animated.timing(v, { toValue: 0, duration: 220, useNativeDriver: false }).start();

    const onSignup = async () => {
        if (!validate()) return;

        btnFill.setValue(0);
        Animated.timing(btnFill, {
            toValue: 1,
            duration: 650,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: false,
        }).start();

        try {
            const mobile = (phone || "").replace(/\s+/g, "");

            const rawBody = {
                name: nullIfEmpty(userName),
                email: nullIfEmpty(email),
                password: nullIfEmpty(pass),
                mobile: nullIfEmpty(mobile),
                location: null,
                locationID: null,
                role: normalizeRole(role),
            };

            const body = (() => {
                const out = {};
                for (const k in rawBody) if (rawBody[k] !== null && rawBody[k] !== undefined) out[k] = rawBody[k];
                if (rawBody.locationID === null) out.locationID = 0;
                return out;
            })();

            console.log("Register BODY ->", body);

            const resp = await registerUser(body);
            console.log("Register success:", resp);

            navigation.navigate("LoginAuthentication");
        } catch (err) {
            console.log("Register error status:", err?.response?.status);
            console.log("Register error data:", err?.response?.data);

            const data = err?.response?.data;

            if (Array.isArray(data?.detail)) {
                let mapped = false;
                data.detail.forEach(e => {
                    const loc = Array.isArray(e?.loc) ? e.loc : [];
                    const field = String(loc[loc.length - 1] || "");
                    const msg = e?.msg || "Invalid";
                    if (field === "name") { setNameError(msg); mapped = true; }
                    if (field === "email") { setEmailError(msg); mapped = true; }
                    if (field === "password") { setPassError(msg); mapped = true; }
                    if (field === "mobile") { setPhoneError(msg); mapped = true; }
                    if (field === "role") { setRoleError(msg); mapped = true; }
                });
                if (!mapped) setEmailError("Registration failed. Please fix highlighted fields.");
                return;
            }

            if (data?.errors && typeof data.errors === "object") {
                if (data.errors.name) setNameError(data.errors.name);
                if (data.errors.email) setEmailError(data.errors.email);
                if (data.errors.password) setPassError(data.errors.password);
                if (data.errors.mobile) setPhoneError(data.errors.mobile);
                if (data.errors.role) setRoleError(data.errors.role);
                if (!Object.keys(data.errors).length) setEmailError(data?.message || "Registration failed.");
                return;
            }

            setEmailError(data?.message || "Registration failed. Please try again.");
        }
    };



    // derived animated colors from theme
    const nameUnderline = nameFocus.interpolate({ inputRange: [0, 1], outputRange: [T.border, T.primary] });
    const phoneUnderline = phoneFocus.interpolate({ inputRange: [0, 1], outputRange: [T.border, T.primary] });
    const emailUnderline = emailFocus.interpolate({ inputRange: [0, 1], outputRange: [T.border, T.primary] });
    const passUnderline = passFocus.interpolate({ inputRange: [0, 1], outputRange: [T.border, T.primary] });
    const confirmUnderline = confirmFocus.interpolate({ inputRange: [0, 1], outputRange: [T.border, T.primary] });

    const btnFillW = btnFill.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] });
    const pulseScale = bgPulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] });
    const pulseOpacity = bgPulse.interpolate({ inputRange: [0, 1], outputRange: [0.12, 0.2] });

    const s = makeStyles(T);

    return (
        <SafeAreaView style={s.safe}>
            <StatusBar barStyle={themeName === "dark" ? "light-content" : "dark-content"} backgroundColor={T.background} />
            <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
                <View style={s.centerContainer}>
                    <Animated.View
                        style={[
                            s.bubble,
                            {
                                backgroundColor: T.primary,
                                top: verticalScale(-10),
                                left: -scale(50),
                                transform: [{ scale: pulseScale }],
                                opacity: pulseOpacity,
                            },
                        ]}
                    />
                    <Animated.View
                        style={[
                            s.bubble,
                            {
                                backgroundColor: T.accent,
                                bottom: verticalScale(-30),
                                right: -scale(20),
                                transform: [{ scale: pulseScale }],
                                opacity: pulseOpacity,
                            },
                        ]}
                    />
                    <ScrollView
                        contentContainerStyle={s.scrollContent}
                        keyboardShouldPersistTaps="handled"
                        showsVerticalScrollIndicator={false}
                    >
                        <Animated.View style={[s.hero, { transform: [{ translateY: heroY }, { scale: heroScale }] }]}>
                            <View style={[s.logoRow, { backgroundColor: T.elevated, shadowColor: T.shadow }]}>
                                <MaterialCommunityIcons name="home-city" size={moderateScale(26)} color={T.accent} />
                                <Text style={[s.brand, { color: T.onBackground }]}>PropRental</Text>
                            </View>
                            <Text style={[s.heroSub, { color: T.muted }]}>Join PropRental to find your next home</Text>
                        </Animated.View>

                        <Animated.View style={[s.card, { opacity: cardOp, transform: [{ translateY: cardY }] }]}>
                            <Text style={[s.title, { color: T.onSurface }]}>Sign Up</Text>

                            <View style={{ marginTop: verticalScale(4) }}>
                                <Text style={[s.label, { color: T.muted }]}>User Name</Text>
                                <Animated.View style={[s.underlineRow, { borderBottomColor: nameUnderline }]}>
                                    <MaterialCommunityIcons name="account-outline" size={moderateScale(18)} color={T.muted} style={{ marginRight: scale(8) }} />
                                    <TextInput
                                        value={userName}
                                        onChangeText={setUserName}
                                        onFocus={() => onFocus(nameFocus)}
                                        onBlur={() => onBlur(nameFocus)}
                                        placeholder="John Doe"
                                        placeholderTextColor={T.disabled}
                                        autoCapitalize="words"
                                        style={[s.input, { color: T.onSurface }]}
                                    />
                                </Animated.View>
                                {nameError ? <Text style={s.errorText}>{nameError}</Text> : null}
                            </View>

                            <View style={{ marginTop: verticalScale(12) }}>
                                <Text style={[s.label, { color: T.muted }]}>Phone</Text>
                                <Animated.View style={[s.underlineRow, { borderBottomColor: phoneUnderline }]}>
                                    <MaterialCommunityIcons name="phone-outline" size={moderateScale(18)} color={T.muted} style={{ marginRight: scale(8) }} />
                                    <TextInput
                                        value={phone}
                                        onChangeText={setPhone}
                                        onFocus={() => onFocus(phoneFocus)}
                                        onBlur={() => onBlur(phoneFocus)}
                                        placeholder="+91 98765 43210"
                                        placeholderTextColor={T.disabled}
                                        keyboardType="phone-pad"
                                        autoCapitalize="none"
                                        style={[s.input, { color: T.onSurface }]}
                                    />
                                </Animated.View>
                                {phoneError ? <Text style={s.errorText}>{phoneError}</Text> : null}

                            </View>

                            <View style={{ marginTop: verticalScale(12) }}>
                                <Text style={[s.label, { color: T.muted }]}>Email</Text>
                                <Animated.View style={[s.underlineRow, { borderBottomColor: emailUnderline }]}>
                                    <MaterialCommunityIcons name="email-outline" size={moderateScale(18)} color={T.muted} style={{ marginRight: scale(8) }} />
                                    <TextInput
                                        value={email}
                                        onChangeText={setEmail}
                                        onFocus={() => onFocus(emailFocus)}
                                        onBlur={() => onBlur(emailFocus)}
                                        placeholder="user@mail.com"
                                        placeholderTextColor={T.disabled}
                                        autoCapitalize="none"
                                        keyboardType="email-address"
                                        style={[s.input, { color: T.onSurface }]}
                                    />
                                </Animated.View>
                                {emailError ? <Text style={s.errorText}>{emailError}</Text> : null}
                            </View>

                            <View style={{ marginTop: verticalScale(12) }}>
                                <Text style={[s.label, { color: T.muted }]}>Password</Text>
                                <Animated.View style={[s.underlineRow, { borderBottomColor: passUnderline }]}>
                                    <MaterialCommunityIcons name="lock-outline" size={moderateScale(18)} color={T.muted} style={{ marginRight: scale(8) }} />
                                    <TextInput
                                        value={pass}
                                        onChangeText={setPass}
                                        onFocus={() => onFocus(passFocus)}
                                        onBlur={() => onBlur(passFocus)}
                                        placeholder="Enter password"
                                        placeholderTextColor={T.disabled}
                                        secureTextEntry={!showPass}
                                        autoCapitalize="none"
                                        style={[s.input, { flex: 1, color: T.onSurface }]}
                                    />
                                    <Pressable onPress={() => setShowPass((v) => !v)} hitSlop={10} style={{ paddingLeft: scale(8) }}>
                                        <MaterialCommunityIcons name={showPass ? "eye-off-outline" : "eye-outline"} size={moderateScale(18)} color={T.muted} />
                                    </Pressable>
                                </Animated.View>
                                {passError ? <Text style={s.errorText}>{passError}</Text> : null}
                            </View>

                            <View style={{ marginTop: verticalScale(12) }}>
                                <Text style={[s.label, { color: T.muted }]}>Confirm Password</Text>
                                <Animated.View style={[s.underlineRow, { borderBottomColor: confirmUnderline }]}>
                                    <MaterialCommunityIcons name="lock-check-outline" size={moderateScale(18)} color={T.muted} style={{ marginRight: scale(8) }} />
                                    <TextInput
                                        value={confirm}
                                        onChangeText={setConfirm}
                                        onFocus={() => onFocus(confirmFocus)}
                                        onBlur={() => onBlur(confirmFocus)}
                                        placeholder="Re-enter password"
                                        placeholderTextColor={T.disabled}
                                        secureTextEntry={!showConfirm}
                                        autoCapitalize="none"
                                        style={[s.input, { flex: 1, color: T.onSurface }]}
                                    />
                                    <Pressable onPress={() => setShowConfirm((v) => !v)} hitSlop={10} style={{ paddingLeft: scale(8) }}>
                                        <MaterialCommunityIcons name={showConfirm ? "eye-off-outline" : "eye-outline"} size={moderateScale(18)} color={T.muted} />
                                    </Pressable>
                                </Animated.View>
                                {confirmError ? <Text style={s.errorText}>{confirmError}</Text> : null}
                            </View>
                            <View style={{ marginTop: verticalScale(12) }}>
                                <Text style={[s.label, { color: T.muted }]}>Role</Text>

                                <View style={s.dropdownWrap}>
                                    <Animated.View style={[s.underlineRow, { borderBottomColor: roleUnderline }]}>
                                        <MaterialCommunityIcons
                                            name="account-switch-outline"
                                            size={moderateScale(18)}
                                            color={T.muted}
                                            style={{ marginRight: scale(8) }}
                                        />

                                        <Pressable
                                            onPress={() => {
                                                const next = !roleOpen;
                                                setRoleOpen(next);
                                                next ? onRoleFocus() : onRoleBlur();
                                            }}
                                            style={[s.input, { flex: 1, justifyContent: "center" }]}
                                        >
                                            <Text style={{ color: T.onSurface, fontSize: moderateScale(14) }}>
                                                {role || "Select role"}
                                            </Text>
                                        </Pressable>

                                        <MaterialCommunityIcons
                                            name={roleOpen ? "chevron-up" : "chevron-down"}
                                            size={moderateScale(20)}
                                            color={T.muted}
                                        />
                                    </Animated.View>

                                    {roleOpen ? (
                                        <View
                                            style={[
                                                s.dropdownMenu,
                                                {
                                                    backgroundColor: T.elevated,
                                                    borderColor: T.border,
                                                    shadowColor: T.shadow,
                                                },
                                            ]}
                                        >
                                            {ROLES.map((opt) => {
                                                const selected = role === opt;
                                                return (
                                                    <Pressable
                                                        key={opt}
                                                        onPress={() => {
                                                            setRole(opt);
                                                            setRoleOpen(false);
                                                            onRoleBlur();
                                                        }}
                                                        style={({ pressed }) => [
                                                            s.dropdownItem,
                                                            {
                                                                backgroundColor: pressed
                                                                    ? (T.primary + "11")
                                                                    : "transparent",
                                                            },
                                                        ]}
                                                    >
                                                        <Text
                                                            style={{
                                                                color: selected ? (T.primary || T.info) : T.onSurface,
                                                                fontWeight: selected ? "700" : "500",
                                                                fontSize: moderateScale(13),
                                                            }}
                                                        >
                                                            {opt}
                                                        </Text>
                                                        {selected ? (
                                                            <MaterialCommunityIcons
                                                                name="check"
                                                                size={moderateScale(16)}
                                                                color={T.primary || T.info}
                                                            />
                                                        ) : null}
                                                    </Pressable>
                                                );
                                            })}
                                        </View>
                                    ) : null}
                                </View>
                                {roleError ? <Text style={s.errorText}>{roleError}</Text> : null}
                            </View>

                            <View style={s.rowBetween}>
                                <BouncyCheckbox checked={accept} onToggle={() => setAccept((r) => !r)} T={T} label="I accept Terms & Privacy" />
                            </View>
                            {termsError ? <Text style={s.errorText}>{termsError}</Text> : null}

                            <Pressable style={[s.loginBtn, { backgroundColor: T.primary }]} onPress={onSignup}>
                                <Animated.View style={[s.btnFill, { width: btnFillW, backgroundColor: T.primaryVariant || T.info }]} />
                                <Text style={[s.loginText, { color: T.onPrimary }]}>Create Account</Text>
                            </Pressable>

                            <Text style={[s.orText, { color: T.muted }]}>Or continue with</Text>

                            <Animated.View style={[s.socialRow, { transform: [{ translateX: socialX }] }]}>
                                <Pressable style={[s.socialBtn, { borderColor: T.border, backgroundColor: T.elevated }]}>
                                    <MaterialCommunityIcons name="google" size={moderateScale(18)} color="#DB4437" />
                                    <Text style={[s.socialTxt, { color: T.onSurface }]}>Google</Text>
                                </Pressable>
                                <Pressable style={[s.socialBtn, { borderColor: T.border, backgroundColor: T.elevated }]}>
                                    <MaterialCommunityIcons name="facebook" size={moderateScale(18)} color="#1877F2" />
                                    <Text style={[s.socialTxt, { color: T.onSurface }]}>Facebook</Text>
                                </Pressable>
                            </Animated.View>

                            <Text style={[s.bottomMuted, { color: T.muted }]}>
                                Already have an account?{" "}
                                <Text style={{ color: T.link, fontWeight: "700" }}>Sign In</Text>
                            </Text>
                        </Animated.View>
                    </ScrollView>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const makeStyles = (T) =>
    StyleSheet.create({
        safe: { flex: 1, backgroundColor: T.background },

        bubble: {
            position: "absolute",
            width: scale(220),
            height: scale(220),
            borderRadius: scale(220) / 2,
        },
        errorText: {
            color: 'red',
            fontSize: moderateScale(12),
            marginTop: verticalScale(6),
        },

        centerContainer: {
            flex: 1,
            paddingHorizontal: scale(16),
            marginTop: verticalScale(50),
        },

        hero: {
            alignItems: "center",
            marginTop: verticalScale(8),
            marginBottom: verticalScale(8),
        },
        logoRow: {
            flexDirection: "row",
            alignItems: "center",
            gap: scale(8),
            paddingHorizontal: scale(14),
            paddingVertical: verticalScale(8),
            borderRadius: moderateScale(14),
            elevation: 2,
            shadowOpacity: 0.06,
            shadowRadius: 8,
            shadowOffset: { width: 0, height: 4 },
        },
        brand: {
            fontSize: moderateScale(18),
            fontWeight: "700",
        },
        heroSub: {
            fontSize: moderateScale(12),
            marginTop: verticalScale(8),
        },

        card: {
            alignSelf: "center",
            width: "100%",
            backgroundColor: T.surface,
            borderRadius: moderateScale(16),
            paddingHorizontal: scale(18),
            paddingVertical: verticalScale(16),
            marginTop: verticalScale(12),
            marginBottom: verticalScale(18),
            elevation: 3,
            shadowColor: T.shadow,
            shadowOpacity: 0.08,
            shadowRadius: 12,
            shadowOffset: { width: 0, height: 8 },
        },
        title: {
            fontSize: moderateScale(20),
            fontWeight: "700",
        },

        label: {
            fontSize: moderateScale(12),
            marginBottom: verticalScale(6),
        },
        underlineRow: {
            flexDirection: "row",
            alignItems: "center",
            borderBottomWidth: 1,
        },
        input: {
            height: verticalScale(35),
            fontSize: moderateScale(14),
            paddingHorizontal: 0,
        },

        rowBetween: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: verticalScale(12),
        },

        loginBtn: {
            marginTop: verticalScale(16),
            height: verticalScale(46),
            borderRadius: moderateScale(10),
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
        },
        btnFill: {
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
        },
        loginText: { fontSize: moderateScale(14), fontWeight: "700" },

        orText: {
            textAlign: "center",
            marginTop: verticalScale(14),
            marginBottom: verticalScale(8),
            fontSize: moderateScale(12),
        },

        socialRow: {
            flexDirection: "row",
            alignItems: "center",
            gap: scale(8),
            marginTop: verticalScale(8),
        },
        socialBtn: {
            flex: 1,
            height: verticalScale(40),
            borderWidth: 1,
            borderRadius: moderateScale(10),
            paddingHorizontal: 0,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
        },
        socialTxt: {
            fontSize: moderateScale(12),
            fontWeight: "600",
            marginLeft: scale(8),
        },

        bottomMuted: {
            marginTop: verticalScale(14),
            textAlign: "center",
            fontSize: moderateScale(12),
        },
        dropdownWrap: {
            position: "relative",
        },

        dropdownMenu: {
            position: "absolute",
            left: 0,
            right: 0,
            top: verticalScale(40),          // underlineRow ke just neeche
            borderWidth: 1,
            borderRadius: moderateScale(10),
            paddingVertical: verticalScale(6),
            elevation: 4,
            shadowOpacity: 0.08,
            shadowRadius: 10,
            shadowOffset: { width: 0, height: 6 },
            zIndex: 20,
        },

        dropdownItem: {
            minHeight: verticalScale(36),
            paddingHorizontal: scale(12),
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
        },

    });

const stylesRow = StyleSheet.create({
    checkWrap: { flexDirection: "row", alignItems: "center" },
    checkbox: {
        width: scale(16),
        height: scale(16),
        borderRadius: scale(3),
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center",
        marginRight: scale(8),
    },
    rememberText: { fontSize: moderateScale(12) },
});
