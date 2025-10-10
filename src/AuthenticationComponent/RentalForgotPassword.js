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
import { BlurView } from "@react-native-community/blur";
import Forget from '../Assets/Images/png-transparent-reset-password-illustration-removebg-preview.png'

export default function RentalForgotPassword() {
    const { theme: T, themeName } = useTheme();
    const navigation = useNavigation();

    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState(["", "", "", "", "", ""]);
    const [sending, setSending] = useState(false);
    const [isOtpSent, setIsOtpSent] = useState(false);

    const heroY = useRef(new Animated.Value(-40)).current;
    const heroScale = useRef(new Animated.Value(0.9)).current;
    const cardY = useRef(new Animated.Value(40)).current;
    const cardOp = useRef(new Animated.Value(0)).current;
    const bgPulse = useRef(new Animated.Value(0)).current;
    const emailFocus = useRef(new Animated.Value(0)).current;
    const btnFill = useRef(new Animated.Value(0)).current;
    const isOldAndroid = Platform.OS === "android" && Platform.Version < 31;

    const otpRefs = useRef(Array.from({ length: 6 }, () => React.createRef()));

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

    const emailUnderline = emailFocus.interpolate({
        inputRange: [0, 1],
        outputRange: [T.border, T.primary],
    });
    const pulseScale = bgPulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] });
    const pulseOpacity = bgPulse.interpolate({ inputRange: [0, 1], outputRange: [0.12, 0.2] });
    const btnFillW = btnFill.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] });

    const s = makeStyles(T);

    const setOtpAt = (index, val) => {
        const next = [...otp];
        next[index] = val;
        setOtp(next);
    };

    const handleOtpChange = (text, index) => {
        const cleaned = text.replace(/\D/g, "");

        if (cleaned.length === 6) {
            const arr = cleaned.slice(0, 6).split("");
            setOtp(arr);
            const lastRef = otpRefs.current[5]?.current;
            if (lastRef) lastRef.focus();
            return;
        }

        const char = cleaned.slice(-1);
        setOtpAt(index, char);

        if (char && index < 5) {
            const nextRef = otpRefs.current[index + 1]?.current;
            nextRef && nextRef.focus();
        }
    };

    const handleOtpKeyPress = (e, index) => {
        if (e.nativeEvent.key === "Backspace") {
            if (otp[index] === "" && index > 0) {
                const prevRef = otpRefs.current[index - 1]?.current;
                prevRef && prevRef.focus();
                setOtpAt(index - 1, "");
            } else {
                setOtpAt(index, "");
            }
        }
    };

    const sendOtp = async () => {
        if (!email.trim()) {
            return;
        }
        setSending(true);
        try {
            setIsOtpSent(true);
            setTimeout(() => otpRefs.current[0]?.current?.focus?.(), 100);
        } finally {
            setSending(false);
        }
    };

    const verifyOtp = () => {
        const code = otp.join("");
        if (!email.trim() || code.length !== 6) {
            return;
        }
        navigation.navigate("CreateNewPassword");
    };


    const onPrimaryPress = () => {
        btnFill.setValue(0);
        Animated.timing(btnFill, {
            toValue: 1,
            duration: 650,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: false,
        }).start(() => {
            if (!isOtpSent) {
                sendOtp();
            } else {
                verifyOtp();
            }
        });
    };


    const primaryLabel = !isOtpSent ? (sending ? "Sending..." : "Send OTP") : "Verify & Continue";
    const primaryDisabled = !isOtpSent ? (sending || !email.trim()) : (otp.join("").length !== 6);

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

                    <Animated.View style={[s.hero, { transform: [{ translateY: heroY }, { scale: heroScale }] }]}>
                        <View style={s.headerImgWrap}>
                            <Image
                                source={Forget}
                                style={s.headerImg}
                                resizeMode="contain" 
                            />

                        </View>
                        <View style={[s.logoRow, { backgroundColor: T.elevated, shadowColor: T.shadow }]}>
                            <MaterialCommunityIcons name="home-city" size={moderateScale(26)} color={T.accent} />
                            <Text style={[s.brand, { color: T.onBackground }]}>PropRental</Text>
                        </View>
                        <Text style={[s.heroSub, { color: T.muted }]}>
                            {!isOtpSent ? "Enter your email to receive an OTP" : "Enter the 6-digit OTP sent to your email"}
                        </Text>
                    </Animated.View>

                    <Animated.View style={[s.card, { opacity: cardOp, transform: [{ translateY: cardY }] }]}>
                        <Text style={[s.title, { color: T.onSurface }]}>
                            {!isOtpSent ? "Send OTP" : "Verify Account"}
                        </Text>

                        {!isOtpSent && (
                            <View style={{ marginTop: verticalScale(8) }}>
                                <Text style={[s.label, { color: T.muted }]}>Email</Text>
                                <Animated.View style={[s.underlineRow, { borderBottomColor: emailUnderline }]}>
                                    <MaterialCommunityIcons
                                        name="email-outline"
                                        size={moderateScale(18)}
                                        color={T.muted}
                                        style={{ marginRight: scale(8) }}
                                    />
                                    <TextInput
                                        value={email}
                                        onChangeText={setEmail}
                                        onFocus={() => onFocus(emailFocus)}
                                        onBlur={() => onBlur(emailFocus)}
                                        placeholder="ex: user@mail.com"
                                        placeholderTextColor={T.disabled}
                                        autoCapitalize="none"
                                        keyboardType="email-address"
                                        style={[s.input, { color: T.onSurface, flex: 1 }]}
                                    />
                                </Animated.View>
                            </View>
                        )}

                        {isOtpSent && (
                            <>
                                <View style={{ marginTop: verticalScale(16) }}>
                                    <Text style={[s.label, { color: T.muted }]}>6-digit OTP</Text>
                                    <View style={otpStyles.row}>
                                        {otp.map((d, i) => (
                                            <TextInput
                                                key={i}
                                                ref={otpRefs.current[i]}
                                                value={d}
                                                onChangeText={(t) => handleOtpChange(t, i)}
                                                onKeyPress={(e) => handleOtpKeyPress(e, i)}
                                                keyboardType="number-pad"
                                                maxLength={1}
                                                placeholder="-"
                                                placeholderTextColor={T.disabled}
                                                style={[
                                                    otpStyles.box,
                                                    {
                                                        borderColor: d ? T.primary : T.border,
                                                        color: T.onSurface,
                                                        backgroundColor: T.elevated,
                                                    },
                                                ]}
                                                returnKeyType={i === 5 ? "done" : "next"}
                                                onFocus={() => {
                                                    if (otpRefs.current[i]?.current?.setSelection) {
                                                        otpRefs.current[i].current.setSelection(0, 1);
                                                    }
                                                }}
                                            />
                                        ))}
                                    </View>
                                </View>

                                <View
                                    style={{
                                        marginTop: verticalScale(10),
                                        flexDirection: "row",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                    }}
                                >
                                    <Pressable
                                        onPress={() => {
                                            sendOtp();
                                        }}
                                        hitSlop={8}
                                    >
                                        <Text style={{ color: T.link, fontWeight: "700", fontSize: moderateScale(12) }}>
                                            Resend OTP
                                        </Text>
                                    </Pressable>

                                    <Pressable
                                        onPress={() => {
                                            setIsOtpSent(false);
                                            setOtp(["", "", "", "", "", ""]);
                                        }}
                                        hitSlop={8}
                                    >
                                        <Text style={{ color: T.link, fontWeight: "700", fontSize: moderateScale(12) }}>
                                            Change email
                                        </Text>
                                    </Pressable>
                                </View>
                            </>
                        )}

                        <Pressable
                            style={[
                                s.loginBtn,
                                { backgroundColor: T.primary }
                            ]}
                            onPress={onPrimaryPress}
                        >
                            <Animated.View
                                style={[
                                    s.btnFill,
                                    { width: btnFillW, backgroundColor: T.primaryVariant || T.info }
                                ]}
                            />
                            <Text style={[s.loginText, { color: T.onPrimary }]}>{primaryLabel}</Text>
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
            marginTop: verticalScale(90),

        },
        headerImgWrap: {
            width: "100%",
            height: verticalScale(120),   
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
            textAlign: "center",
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
            marginTop: verticalScale(18),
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
            marginBottom: verticalScale(10),
            fontSize: moderateScale(12),
        },
        socialBtn: {
            height: verticalScale(40),
            borderWidth: 1,
            borderRadius: moderateScale(10),
            paddingHorizontal: scale(14),
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: scale(8),
        },
        socialTxt: {
            fontSize: moderateScale(12),
            fontWeight: "600",
        },
    });

const otpStyles = StyleSheet.create({
    row: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: scale(8),
    },
    box: {
        width: scale(40),
        height: verticalScale(42),
        borderWidth: 1,
        borderRadius: moderateScale(8),
        textAlign: "center",
        fontSize: moderateScale(16),
    },
});
