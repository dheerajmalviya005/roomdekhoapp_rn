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
    Image
} from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { useTheme } from "../Constant/theme";
import { useNavigation } from "@react-navigation/native";
import NewPassword from '../Assets/Images/pngtree-worries-before-exams-isolated-cartoon-vector-illustrations-picture-image_8710545.png'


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

export default function CreateNewPassword() {
    const { theme: T, themeName } = useTheme();
    const navigation = useNavigation();

    const [newPass, setNewPass] = useState("");
    const [confirmPass, setConfirmPass] = useState("");

    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const newPassFocus = useRef(new Animated.Value(0)).current;
    const confirmFocus = useRef(new Animated.Value(0)).current;

    const heroY = useRef(new Animated.Value(-40)).current;
    const heroScale = useRef(new Animated.Value(0.9)).current;
    const cardY = useRef(new Animated.Value(40)).current;
    const cardOp = useRef(new Animated.Value(0)).current;
    const bgPulse = useRef(new Animated.Value(0)).current;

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
                Animated.spring(heroScale, {
                    toValue: 1,
                    useNativeDriver: true,
                    friction: 6,
                }),
            ]),
            Animated.parallel([
                Animated.timing(cardY, {
                    toValue: 0,
                    duration: 550,
                    easing: Easing.out(Easing.cubic),
                    useNativeDriver: true,
                }),
                Animated.timing(cardOp, {
                    toValue: 1,
                    duration: 550,
                    useNativeDriver: true,
                }),
            ]),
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
        Animated.timing(v, {
            toValue: 1,
            duration: 220,
            useNativeDriver: false,
        }).start();
    const onBlur = (v) =>
        Animated.timing(v, {
            toValue: 0,
            duration: 220,
            useNativeDriver: false,
        }).start();

    const onSubmit = () => {
        if (!newPass || !confirmPass) {
            console.warn("Please fill both fields");
            return;
        }
        if (newPass !== confirmPass) {
            console.warn("Passwords do not match");
            return;
        }

        btnFill.setValue(0);
        Animated.timing(btnFill, {
            toValue: 1,
            duration: 650,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: false,
        }).start(() => {
            navigation.navigate("SignAuthentication");
        });
    };

    const newPassUnderline = newPassFocus.interpolate({
        inputRange: [0, 1],
        outputRange: [T.border, T.primary],
    });
    const confirmUnderline = confirmFocus.interpolate({
        inputRange: [0, 1],
        outputRange: [T.border, T.primary],
    });

    const btnFillW = btnFill.interpolate({
        inputRange: [0, 1],
        outputRange: ["0%", "100%"],
    });
    const pulseScale = bgPulse.interpolate({
        inputRange: [0, 1],
        outputRange: [1, 1.06],
    });
    const pulseOpacity = bgPulse.interpolate({
        inputRange: [0, 1],
        outputRange: [0.12, 0.2],
    });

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

                    <Animated.View
                        style={[s.hero, { transform: [{ translateY: heroY }, { scale: heroScale }] }]}
                    >
                        <View style={s.headerImgWrap}>
                            <Image
                                source={NewPassword}
                                style={s.headerImg}
                                resizeMode="contain"
                            />
                        </View>
                        <View style={[s.logoRow, { backgroundColor: T.elevated, shadowColor: T.shadow }]}>
                            <MaterialCommunityIcons
                                name="home-city"
                                size={moderateScale(26)}
                                color={T.accent}
                            />
                            <Text style={[s.brand, { color: T.onBackground }]}>PropRental</Text>
                        </View>
                        <Text style={[s.heroSub, { color: T.muted }]}>
                            Set a new password to continue
                        </Text>
                    </Animated.View>

                    <Animated.View
                        style={[s.card, { opacity: cardOp, transform: [{ translateY: cardY }] }]}
                    >
                        <Text style={[s.title, { color: T.onSurface }]}>Create New Password</Text>

                        <View style={{ marginTop: verticalScale(8) }}>
                            <Text style={[s.label, { color: T.muted }]}>New Password</Text>
                            <Animated.View
                                style={[s.underlineRow, { borderBottomColor: newPassUnderline }]}
                            >
                                <MaterialCommunityIcons
                                    name="lock-outline"
                                    size={moderateScale(18)}
                                    color={T.muted}
                                    style={{ marginRight: scale(8) }}
                                />
                                <TextInput
                                    value={newPass}
                                    onChangeText={setNewPass}
                                    onFocus={() => onFocus(newPassFocus)}
                                    onBlur={() => onBlur(newPassFocus)}
                                    placeholder="Enter new password"
                                    placeholderTextColor={T.disabled}
                                    secureTextEntry={!showNew}
                                    autoCapitalize="none"
                                    style={[s.input, { flex: 1, color: T.onSurface }]}
                                />
                                <Pressable
                                    onPress={() => setShowNew((v) => !v)}
                                    hitSlop={10}
                                    style={{ paddingLeft: scale(8) }}
                                >
                                    <MaterialCommunityIcons
                                        name={showNew ? "eye-off-outline" : "eye-outline"}
                                        size={moderateScale(18)}
                                        color={T.muted}
                                    />
                                </Pressable>
                            </Animated.View>
                        </View>

                        <View style={{ marginTop: verticalScale(14) }}>
                            <Text style={[s.label, { color: T.muted }]}>Confirm Password</Text>
                            <Animated.View
                                style={[s.underlineRow, { borderBottomColor: confirmUnderline }]}
                            >
                                <MaterialCommunityIcons
                                    name="lock-check-outline"
                                    size={moderateScale(18)}
                                    color={T.muted}
                                    style={{ marginRight: scale(8) }}
                                />
                                <TextInput
                                    value={confirmPass}
                                    onChangeText={setConfirmPass}
                                    onFocus={() => onFocus(confirmFocus)}
                                    onBlur={() => onBlur(confirmFocus)}
                                    placeholder="Re-enter new password"
                                    placeholderTextColor={T.disabled}
                                    secureTextEntry={!showConfirm}
                                    autoCapitalize="none"
                                    style={[s.input, { flex: 1, color: T.onSurface }]}
                                />
                                <Pressable
                                    onPress={() => setShowConfirm((v) => !v)}
                                    hitSlop={10}
                                    style={{ paddingLeft: scale(8) }}
                                >
                                    <MaterialCommunityIcons
                                        name={showConfirm ? "eye-off-outline" : "eye-outline"}
                                        size={moderateScale(18)}
                                        color={T.muted}
                                    />
                                </Pressable>
                            </Animated.View>
                        </View>

                        <Pressable style={[s.loginBtn, { backgroundColor: T.primary }]} onPress={onSubmit}>
                            <Animated.View
                                style={[
                                    s.btnFill,
                                    { width: btnFillW, backgroundColor: T.primaryVariant || T.info },
                                ]}
                            />
                            <Text style={[s.loginText, { color: T.onPrimary }]}>Update Password</Text>
                        </Pressable>
                    </Animated.View>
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

        centerContainer: {
            flex: 1,
            paddingHorizontal: scale(16),
            marginTop: verticalScale(30),
        },
        headerImgWrap: {
            width: "100%",
            height: verticalScale(160),
            borderRadius: moderateScale(14),
            overflow: "hidden",

        },

        headerImg: {
            width: "100%",
            height: "100%",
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
