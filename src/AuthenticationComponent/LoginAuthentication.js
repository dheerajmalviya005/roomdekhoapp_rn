// RentalAnimatedLogin.js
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
    ScrollView,
} from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { useTheme } from "../Constant/theme";
import { useNavigation } from "@react-navigation/native";
import { useHeaderHeight } from "@react-navigation/elements";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { loginUser, getStoredUserPayload } from "../services/authService";

function BouncyCheckbox({ checked, onToggle, T }) {
    const scaleA = useRef(new Animated.Value(checked ? 1 : 0)).current;
    useEffect(() => {
        Animated.spring(scaleA, {
            toValue: checked ? 1 : 0,
            useNativeDriver: true,
            friction: 6,
            tension: 120,
        }).start();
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
                    {checked ? (
                        <MaterialCommunityIcons
                            name="check-bold"
                            size={moderateScale(12)}
                            color={T.onPrimary}
                        />
                    ) : null}
                </Animated.View>
            </View>
            <Text style={[stylesRow.rememberText, { color: T.onBackground }]}>
                Remember me
            </Text>
        </Pressable>
    );
}

export default function RentalAnimatedLogin() {
    const { theme: T, themeName } = useTheme();
    const navigation = useNavigation();
    const headerHeight = useHeaderHeight();
    const insets = useSafeAreaInsets();
    const keyboardOffset = Platform.select({ ios: headerHeight, android: 0 });

    const [email, setEmail] = useState("");
    const [pass, setPass] = useState("");
    const [emailError, setEmailError] = useState("");
    const [passError, setPassError] = useState("");
    const [apiError, setApiError] = useState("");
    const [loading, setLoading] = useState(false);
    const [show, setShow] = useState(false);
    const [remember, setRemember] = useState(true);
    const [emailFocused, setEmailFocused] = useState(false);

    const heroY = useRef(new Animated.Value(-40)).current;
    const heroScale = useRef(new Animated.Value(0.9)).current;
    const cardY = useRef(new Animated.Value(40)).current;
    const cardOp = useRef(new Animated.Value(0)).current;
    const socialX = useRef(new Animated.Value(40)).current;
    const bgPulse = useRef(new Animated.Value(0)).current;

    const passFocus = useRef(new Animated.Value(0)).current;
    const btnFill = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.sequence([
            Animated.parallel([
                Animated.timing(heroY, {
                    toValue: 0,
                    duration: 600,
                    easing: Easing.out(Easing.cubic),
                    useNativeDriver: true,
                }),
                Animated.spring(heroScale, { toValue: 1, useNativeDriver: true, friction: 6 }),
            ]),
            Animated.parallel([
                Animated.timing(cardY, {
                    toValue: 0,
                    duration: 550,
                    easing: Easing.out(Easing.cubic),
                    useNativeDriver: true,
                }),
                Animated.timing(cardOp, { toValue: 1, duration: 550, useNativeDriver: true }),
            ]),
            Animated.timing(socialX, {
                toValue: 0,
                duration: 500,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
            }),
        ]).start();

        Animated.loop(
            Animated.sequence([
                Animated.timing(bgPulse, {
                    toValue: 1,
                    duration: 2500,
                    easing: Easing.inOut(Easing.quad),
                    useNativeDriver: true,
                }),
                Animated.timing(bgPulse, {
                    toValue: 0,
                    duration: 2500,
                    easing: Easing.inOut(Easing.quad),
                    useNativeDriver: true,
                }),
            ])
        ).start();
    }, []);

    const onFocus = (v) =>
        Animated.timing(v, { toValue: 1, duration: 220, useNativeDriver: false }).start();
    const onBlur = (v) =>
        Animated.timing(v, { toValue: 0, duration: 220, useNativeDriver: false }).start();

    const onLogin = async () => {
        setEmailError("");
        setPassError("");
        setApiError("");

        if (!email.trim()) {
            setEmailError("Email or phone is required");
            return;
        }
        if (!pass.trim()) {
            setPassError("Password is required");
            return;
        }

        try {
            setLoading(true);

            const res = await loginUser(email, pass);
            console.log("Login success:", res);

            let payload = await getStoredUserPayload();
            const role = (payload?.role || "").toString().toUpperCase();
            console.log("Role from token:", role);

            if (role === "TENANT") {
                navigation.navigate("BottomTab");
            } else if (role === "OWNER") {
                navigation.navigate("RenterBottomNavigation");
            } else {
                setApiError("Access role not assigned. Please contact support.");
            }
        } catch (error) {
            console.log("Login Error:", error);
            setApiError(error?.response?.data?.message || "Invalid email or password");
        } finally {
            setLoading(false);
        }
    };

    const passUnderline = passFocus.interpolate({
        inputRange: [0, 1],
        outputRange: [T.border, T.primary],
    });
    const btnFillW = btnFill.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] });
    const pulseScale = bgPulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] });
    const pulseOpacity = bgPulse.interpolate({ inputRange: [0, 1], outputRange: [0.12, 0.2] });

    const s = makeStyles(T);

    return (
        <SafeAreaView style={s.safe}>
            <StatusBar
                barStyle={themeName === "dark" ? "light-content" : "dark-content"}
                backgroundColor={T.background}
            />

            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === "ios" ? "padding" : undefined}
                keyboardVerticalOffset={keyboardOffset}
            >
                <ScrollView
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={[
                        s.scrollContent,
                        { paddingBottom: insets.bottom + verticalScale(24) },
                    ]}
                >
                    <View style={s.centerContainer}>
                        <Animated.View
                            style={[
                                s.bubble,
                                {
                                    backgroundColor: T.primary,
                                    top: verticalScale(-100),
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

                        <Animated.View style={[s.hero, { transform: [{ translateY: heroY }, { scale: heroScale }] }]}>
                            <View style={[s.logoRow, { backgroundColor: T.elevated, shadowColor: T.shadow }]}>
                                <MaterialCommunityIcons name="home-city" size={moderateScale(26)} color={T.accent} />
                                <Text style={[s.brand, { color: T.onBackground }]}>PropRental</Text>
                            </View>
                            <Text style={[s.heroSub, { color: T.muted }]}>
                                Find your next home — sign in to continue
                            </Text>
                        </Animated.View>

                        <Animated.View style={[s.card, { opacity: cardOp, transform: [{ translateY: cardY }] }]}>
                            <Text style={[s.title, { color: T.onSurface }]}>Sign In</Text>

                            {/* Email / Phone */}
                            <View style={{ marginTop: verticalScale(4) }}>
                                <Text style={[s.label, { color: T.muted }]}>Email / Phone</Text>
                                <View
                                    style={[
                                        s.underlineRow,
                                        { borderBottomColor: emailFocused ? T.primary : T.border },
                                    ]}
                                >
                                    <MaterialCommunityIcons
                                        name="email-outline"
                                        size={moderateScale(18)}
                                        color={T.muted}
                                        style={{ marginRight: scale(8) }}
                                    />
                                    <TextInput
                                        value={email}
                                        onChangeText={setEmail}
                                        onFocus={() => setEmailFocused(true)}
                                        onBlur={() => setEmailFocused(false)}
                                        placeholder="ex: user@mail.com or +91 98765 43210"
                                        placeholderTextColor={T.disabled}
                                        autoCapitalize="none"
                                        keyboardType="email-address"
                                        style={[s.input, { color: T.onSurface }]}
                                        returnKeyType="next"
                                    />
                                </View>
                                {emailError ? <Text style={s.errorText}>{emailError}</Text> : null}
                            </View>

                            {/* Password */}
                            <View style={{ marginTop: verticalScale(14) }}>
                                <Text style={[s.label, { color: T.muted }]}>Password</Text>
                                <Animated.View style={[s.underlineRow, { borderBottomColor: passUnderline }]}>
                                    <MaterialCommunityIcons
                                        name="lock-outline"
                                        size={moderateScale(18)}
                                        color={T.muted}
                                        style={{ marginRight: scale(8) }}
                                    />
                                    <TextInput
                                        value={pass}
                                        onChangeText={setPass}
                                        onFocus={() => onFocus(passFocus)}
                                        onBlur={() => onBlur(passFocus)}
                                        placeholder="Enter password"
                                        placeholderTextColor={T.disabled}
                                        secureTextEntry={!show}
                                        autoCapitalize="none"
                                        style={[s.input, { flex: 1, color: T.onSurface }]}
                                        returnKeyType="done"
                                        onSubmitEditing={onLogin}
                                    />
                                    <Pressable onPress={() => setShow((v) => !v)} hitSlop={10} style={{ paddingLeft: scale(8) }}>
                                        <MaterialCommunityIcons
                                            name={show ? "eye-off-outline" : "eye-outline"}
                                            size={moderateScale(18)}
                                            color={T.muted}
                                        />
                                    </Pressable>
                                </Animated.View>
                                {passError ? <Text style={s.errorText}>{passError}</Text> : null}
                            </View>

                            <View style={s.rowBetween}>
                                <BouncyCheckbox checked={remember} onToggle={() => setRemember((r) => !r)} T={T} />
                                <Pressable onPress={() => navigation.navigate("RentalForgotPassword")}>
                                    <Text style={[s.forgot, { color: T.link }]}>Forgot password?</Text>
                                </Pressable>
                            </View>

                            <Pressable
                                style={[s.loginBtn, { backgroundColor: T.primary, opacity: loading ? 0.7 : 1 }]}
                                onPress={onLogin}
                                disabled={loading}
                            >
                                <Animated.View
                                    style={[s.btnFill, { width: btnFillW, backgroundColor: T.primaryVariant || T.info }]}
                                />
                                <Text style={[s.loginText, { color: T.onPrimary }]}>
                                    {loading ? "Signing In..." : "Sign In"}
                                </Text>
                            </Pressable>

                            {apiError ? (
                                <Text style={{ color: "red", fontSize: 13, marginTop: 6, textAlign: "center" }}>
                                    {apiError}
                                </Text>
                            ) : null}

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

                            <Pressable onPress={() => navigation.navigate("SignAuthentication")}>
                                <Text style={[s.bottomMuted, { color: T.muted }]}>
                                    Don’t have an account? <Text style={{ color: T.link, fontWeight: "700" }}>Sign Up</Text>
                                </Text>
                            </Pressable>
                        </Animated.View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const makeStyles = (T) =>
    StyleSheet.create({
        safe: { flex: 1, backgroundColor: T.background },
        scrollContent: {
            flexGrow: 1,
            paddingHorizontal: scale(16),
        },
        bubble: {
            position: "absolute",
            width: scale(220),
            height: scale(220),
            borderRadius: scale(220) / 2,
        },
        centerContainer: {
            flex: 1,
            marginTop: verticalScale(90),
        },
        errorText: {
            color: "red",
            fontSize: moderateScale(12),
            marginTop: verticalScale(4),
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
            paddingBottom: verticalScale(6),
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
        forgot: { fontSize: moderateScale(12), fontWeight: "600" },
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
