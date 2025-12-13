import React, { useCallback, useState } from "react";
import {
    SafeAreaView,
    View,
    Text,
    TouchableOpacity,
    Image,
    Switch,
    ScrollView,
    StyleSheet,
    Alert,
    StatusBar,
    ActionSheetIOS,
    Platform,
    Modal,
    Pressable,
    Animated,
    Easing,
} from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import LinearGradient from "react-native-linear-gradient";
import { useTheme } from "../../../Constant/theme";
import images from "../../../Assets/Images/images.jpg";
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { logoutUser, isAuthenticated } from "../../../services/authService";
import { useFocusEffect } from "@react-navigation/native";
const TAB_BAR_SPACE = verticalScale(90);

export default function ProfileScreen({ navigation }) {
    const { theme: T, themeName } = useTheme();
    const [pickerOpen, setPickerOpen] = useState(false);
    const [showLogout, setShowLogout] = useState(false);
    const [showDelete, setShowDelete] = useState(false);


    useFocusEffect(
        React.useCallback(() => {
            let active = true;
            (async () => {
                const ok = await isAuthenticated();
                if (active && !ok) {
                    navigation.reset({ index: 0, routes: [{ name: "LoginAuthentication" }] });
                }
            })();
            return () => { active = false; };
        }, [navigation])
    );


    const toImageSource = (val) => {
        if (!val) return null;
        if (typeof val === "number") return val;
        if (typeof val === "string" && (val.startsWith("/") || val.startsWith("file:/"))) {
            return { uri: val.startsWith("file://") ? val : `file://${val}` };
        }
        return typeof val === "string" ? { uri: val } : null;
    };

    const [user, setUser] = useState({
        name: "Aarav Mehta",
        role: "Admin",
        email: "aarav.mehta@example.com",
        phone: "+91 98765 43210",
        avatar: images,
    });

    const [stats] = useState({
        listings: 42,
        published: 31,
        drafts: 11,
    });

    const [notif, setNotif] = useState(true);

    const onUploadAvatar = () => {
        setPickerOpen(true);
    };


    const onLogout = () => setShowLogout(true);
    const onDelete = () => setShowDelete(true);

    const pickImage = async (source, setUser) => {
        try {
            const commonOpts = {
                mediaType: 'photo',
                selectionLimit: 1,
                maxWidth: 1024,
                maxHeight: 1024,
                quality: 0.8,
                includeBase64: false,
            };

            const result =
                source === 'camera'
                    ? await launchCamera({ ...commonOpts, cameraType: 'front', saveToPhotos: false })
                    : await launchImageLibrary(commonOpts);

            if (result.didCancel) return;
            if (result.errorCode) {
                Alert.alert("Error", result.errorMessage || result.errorCode);
                return;
            }

            const asset = result.assets && result.assets[0];
            if (asset?.uri) {
                setUser(prev => ({ ...prev, avatar: asset.uri }));
            } else {
                Alert.alert("Oops", "Couldn't get the selected image.");
            }
        } catch (e) {
            Alert.alert("Error", String(e?.message || e));
        }
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: T.background }}>
            <StatusBar
                barStyle={themeName === "dark" ? "light-content" : "dark-content"}
                backgroundColor={themeName === "dark" ? "#1a1a2e" : "#667eea"}
            />
            <View style={[s.header]}>
                <Text style={[s.headerTitle, { color: T.onBackground }]}>Profile</Text>
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: scale(16), paddingBottom: TAB_BAR_SPACE + verticalScale(16), }}            >
                {/* Profile Card with Premium Shadow */}
                <View style={[s.profileCard, { backgroundColor: T.elevated, borderColor: T.border }]}>
                    <View style={{ alignItems: "center" }}>
                        {/* Avatar with Glow Effect */}
                        <View style={s.avatarContainer}>
                            <LinearGradient
                                colors={["#667eea", "#764ba2", "#f093fb"]}
                                style={s.avatarGlow}
                            />
                            <Image
                                source={toImageSource(user.avatar) || images}
                                style={s.avatar}
                                resizeMode="cover"
                            />
                            <TouchableOpacity style={s.camBtn} onPress={onUploadAvatar}>
                                <LinearGradient
                                    colors={["#667eea", "#764ba2"]}
                                    style={s.camBtnGradient}
                                >
                                    <MaterialCommunityIcons name="camera" size={moderateScale(16)} color="#fff" />
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>

                        <Text style={[s.name, { color: T.onBackground }]}>{user.name}</Text>

                        {/* Role Badge with Gradient */}
                        <LinearGradient
                            colors={themeName === "dark" ? ["#2d2d44", "#1a1a2e"] : ["#f0f4ff", "#e8ecff"]}
                            style={[s.rolePill, { borderColor: T.border }]}
                        >
                            <MaterialCommunityIcons name="shield-account" size={moderateScale(14)} color="#667eea" />
                            <Text style={[s.roleTxt, { color: "#667eea" }]}>{user.role}</Text>
                        </LinearGradient>

                        <View style={s.contactRow}>
                            <RowIconText icon="email-outline" text={user.email} T={T} />
                            <RowIconText icon="phone" text={user.phone} T={T} />
                        </View>
                    </View>

                    {/* KPI Cards with Glass Effect */}
                    <View style={s.kpiRow}>
                        <Kpi C={T} icon="home-analytics" label="Listings" value={stats.listings} tint="#667eea" themeName={themeName} />
                        <Kpi C={T} icon="check-decagram" label="Published" value={stats.published} tint="#10b981" themeName={themeName} />
                        <Kpi C={T} icon="file-document-edit" label="Drafts" value={stats.drafts} tint="#f59e0b" themeName={themeName} />
                    </View>
                </View>

                <Section title="Account" T={T}>
                    <ListItem T={T} icon="pencil" label="Edit profile" onPress={() => navigation?.navigate?.("EditProfileScreen")} />
                    <ListItem T={T} icon="form-textbox-password" label="Change password" onPress={() => navigation?.navigate?.("ChangePasswordScreen")} last />
                </Section>

                <Section title="Preferences" T={T}>
                    <ListItem
                        T={T}
                        icon="bell-outline"
                        label="Notifications"
                        right={
                            <Switch
                                value={notif}
                                onValueChange={setNotif}
                                thumbColor={notif ? T.onPrimary : undefined}
                                trackColor={{ true: T.primary, false: T.disabled }}
                            />
                        }
                    />
                    <ListItem
                        T={T}
                        icon="weather-night"
                        label="Appearance"
                        sub={themeName === "dark" ? "Dark" : "Light"}
                        onPress={() => navigation?.navigate?.("Appearance")}
                    />
                    <ListItem
                        T={T}
                        icon="translate"
                        label="Language"
                        sub="English (India)"
                        onPress={() => navigation?.navigate?.("Language")}
                        last
                    />
                </Section>

                {/* <Section title="Organization" T={T}>
                    <ListItem T={T} icon="bank" label="Payout details" onPress={() => navigation?.navigate?.("Payouts")} />
                    <ListItem T={T} icon="account-group-outline" label="Team members" onPress={() => navigation?.navigate?.("Team")} last />
                </Section> */}

                <View style={[s.card, { backgroundColor: T.elevated, borderColor: T.border }]}>
                    <TouchableOpacity style={[s.dangerBtn, { backgroundColor: T.surface }]} onPress={onLogout}>
                        <MaterialCommunityIcons name="logout" size={moderateScale(16)} color={T.error} />
                        <Text style={[s.dangerTxt, { color: T.error }]}>Logout</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={[s.dangerBtn, { backgroundColor: T.surface, marginTop: verticalScale(8) }]} onPress={onDelete}>
                        <MaterialCommunityIcons name="delete-outline" size={moderateScale(16)} color={T.error} />
                        <Text style={[s.dangerTxt, { color: T.error }]}>Delete account</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
            <PhotoSourceSheet
                open={pickerOpen}
                onClose={() => setPickerOpen(false)}
                T={T}
                onPickCamera={() => { setPickerOpen(false); pickImage('camera', setUser); }}
                onPickGallery={() => { setPickerOpen(false); pickImage('gallery', setUser); }}
            />


            <ConfirmModal
                open={showLogout}
                onCancel={() => setShowLogout(false)}
                onConfirm={async () => {
                    try {
                        setShowLogout(false);
                        await logoutUser();
                        navigation.reset({
                            index: 0,
                            routes: [{ name: "LoginAuthentication" }],
                        });
                    } catch (e) {
                        navigation.reset({
                            index: 0,
                            routes: [{ name: "LoginAuthentication" }],
                        });
                    }
                }}
                T={T}
                icon="logout"
                title="Logout?"
                message="You’ll need to sign in again to access your account."
                confirmLabel="Logout"
                confirmTone="warning"
            />

            <ConfirmModal
                open={showDelete}
                onCancel={() => setShowDelete(false)}
                onConfirm={() => {
                    setShowDelete(false);
                }}
                T={T}
                icon="delete-outline"
                title="Delete account?"
                message="This permanently removes your account and all data. This action cannot be undone."
                confirmLabel="Delete"
                confirmTone="danger"
            />

        </SafeAreaView>
    );
}

function RowIconText({ icon, text, T }) {
    return (
        <View style={rowStyles.wrap}>
            <MaterialCommunityIcons name={icon} size={moderateScale(14)} color={T.muted} />
            <Text style={[rowStyles.txt, { color: T.onBackground }]} numberOfLines={1}>{text}</Text>
        </View>
    );
}

function Kpi({ C, icon, label, value, tint, themeName }) {
    return (
        <View style={[kpiStyles.card, { backgroundColor: C.surface, borderColor: C.border, shadowColor: tint }]}>
            <View style={[kpiStyles.iconWrap, { backgroundColor: `${tint}15` }]}>
                <MaterialCommunityIcons name={icon} size={moderateScale(18)} color={tint} />
            </View>
            <Text style={[kpiStyles.value, { color: C.onBackground }]}>{value}</Text>
            <Text style={[kpiStyles.label, { color: C.muted }]}>{label}</Text>
        </View>
    );
}

function Section({ title, T, children }) {
    return (
        <View style={{ marginTop: verticalScale(12) }}>
            <Text style={{ color: T.onBackground, fontWeight: "800", fontSize: moderateScale(14), marginBottom: verticalScale(8) }}>
                {title}
            </Text>
            <View style={[s.card, { backgroundColor: T.elevated, borderColor: T.border, paddingVertical: 0 }]}>
                {children}
            </View>
        </View>
    );
}

function ListItem({ T, icon, label, sub, right, onPress, last = false }) {
    return (
        <TouchableOpacity
            onPress={onPress}
            activeOpacity={onPress ? 0.85 : 1}
            style={[
                itemStyles.row,
                {
                    borderBottomWidth: last ? 0 : 1,
                    borderBottomColor: T.border,
                    backgroundColor: T.elevated,
                },
            ]}
        >
            <View style={[itemStyles.leftIcon, { backgroundColor: T.surface }]}>
                <MaterialCommunityIcons name={icon} size={moderateScale(18)} color={T.onBackground} />
            </View>
            <View style={{ flex: 1 }}>
                <Text style={[itemStyles.label, { color: T.onBackground }]}>{label}</Text>
                {!!sub && <Text style={[itemStyles.sub, { color: T.muted }]}>{sub}</Text>}
            </View>

            {right ? (
                right
            ) : (
                <MaterialCommunityIcons name="chevron-right" size={moderateScale(20)} color={T.muted} />
            )}
        </TouchableOpacity>
    );
}
function PhotoSourceSheet({ open, onClose, onPickCamera, onPickGallery, T }) {
    const slide = React.useRef(new Animated.Value(0)).current; // 0=hidden, 1=shown

    React.useEffect(() => {
        Animated.timing(slide, {
            toValue: open ? 1 : 0,
            duration: 220,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
        }).start();
    }, [open, slide]);

    if (!open) return null;

    const translateY = slide.interpolate({ inputRange: [0, 1], outputRange: [300, 0] });
    const backdropOpacity = slide.interpolate({ inputRange: [0, 1], outputRange: [0, 0.5] });

    return (
        <Modal transparent animationType="none" visible onRequestClose={onClose}>
            <Animated.View style={{ flex: 1, backgroundColor: T.onBackground, opacity: backdropOpacity }} />
            <Pressable onPress={onClose} style={{ position: "absolute", inset: 0 }} />
            <Animated.View style={{ position: "absolute", left: 0, right: 0, bottom: 0, transform: [{ translateY }] }}>
                <View
                    style={{
                        margin: scale(12),
                        marginBottom: scale(18),
                        backgroundColor: T.elevated,
                        borderRadius: scale(18),
                        borderWidth: 1,
                        borderColor: T.border,
                        paddingVertical: verticalScale(10),
                        paddingHorizontal: scale(12),
                        shadowColor: "#000",
                        shadowOpacity: 0.12,
                        shadowRadius: 10,
                        elevation: 10,
                    }}
                >
                    <View
                        style={{
                            alignSelf: "center",
                            width: scale(38),
                            height: verticalScale(4),
                            borderRadius: 2,
                            backgroundColor: T.border,
                            marginBottom: verticalScale(8),
                        }}
                    />

                    <Text style={{ color: T.onBackground, fontWeight: "800", fontSize: moderateScale(14), marginBottom: verticalScale(4) }}>
                        Update photo
                    </Text>
                    <Text style={{ color: T.muted, marginBottom: verticalScale(10) }}>Choose a source</Text>

                    <View style={{ gap: verticalScale(8) }}>
                        <PickerRow
                            T={T}
                            icon="camera-outline"
                            title="Camera"
                            subtitle="Take a new photo"
                            onPress={onPickCamera}
                        />
                        <PickerRow
                            T={T}
                            icon="image-multiple-outline"
                            title="Gallery"
                            subtitle="Pick from your library"
                            onPress={onPickGallery}
                        />
                    </View>

                    <TouchableOpacity
                        onPress={onClose}
                        activeOpacity={0.9}
                        style={{
                            height: verticalScale(44),
                            marginTop: verticalScale(12),
                            borderRadius: scale(12),
                            borderWidth: 1,
                            borderColor: T.border,
                            backgroundColor: T.surface,
                            alignItems: "center",
                            justifyContent: "center",
                            flexDirection: "row",
                        }}
                    >
                        <MaterialCommunityIcons name="close" size={moderateScale(16)} color={T.onBackground} />
                        <Text style={{ marginLeft: scale(6), fontWeight: "800", fontSize: moderateScale(12), color: T.onBackground }}>
                            Cancel
                        </Text>
                    </TouchableOpacity>
                </View>
            </Animated.View>
        </Modal>
    );
}

function PickerRow({ T, icon, title, subtitle, onPress }) {
    return (
        <TouchableOpacity
            onPress={onPress}
            activeOpacity={0.9}
            style={{
                borderWidth: 1,
                borderColor: T.border,
                backgroundColor: T.surface,
                borderRadius: scale(12),
                paddingVertical: verticalScale(10),
                paddingHorizontal: scale(10),
                flexDirection: "row",
                alignItems: "center",
            }}
        >
            <View
                style={{
                    width: scale(36),
                    height: scale(36),
                    borderRadius: scale(10),
                    backgroundColor: T.elevated,
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: scale(10),
                    borderWidth: 1,
                    borderColor: T.border,
                }}
            >
                <MaterialCommunityIcons name={icon} size={moderateScale(18)} color={T.onBackground} />
            </View>
            <View style={{ flex: 1 }}>
                <Text style={{ color: T.onBackground, fontWeight: "800", fontSize: moderateScale(13) }}>{title}</Text>
                <Text style={{ color: T.muted, marginTop: verticalScale(2) }}>{subtitle}</Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={moderateScale(22)} color={T.muted} />
        </TouchableOpacity>
    );
}
function ConfirmModal({
    open,
    onCancel,
    onConfirm,
    T,
    icon = "alert-circle-outline",
    title = "Are you sure?",
    message = "",
    confirmLabel = "Confirm",
    cancelLabel = "Cancel",
    confirmTone = "primary",
}) {
    const scaleAnim = React.useRef(new Animated.Value(0.9)).current;
    const fadeAnim = React.useRef(new Animated.Value(0)).current;

    React.useEffect(() => {
        if (open) {
            Animated.parallel([
                Animated.timing(fadeAnim, { toValue: 1, duration: 180, useNativeDriver: true }),
                Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, friction: 6 }),
            ]).start();
        } else {
            fadeAnim.setValue(0);
            scaleAnim.setValue(0.9);
        }
    }, [open, fadeAnim, scaleAnim]);

    if (!open) return null;

    const toneMap = {
        primary: { bg: T.primary, fg: T.onPrimary, bd: T.primary },
        info: { bg: T.info, fg: T.onPrimary, bd: T.info },
        warning: { bg: T.warning, fg: T.onPrimary, bd: T.warning },
        danger: { bg: T.error, fg: T.onPrimary, bd: T.error },
    };
    const tone = toneMap[confirmTone] || toneMap.primary;

    return (
        <Modal visible transparent animationType="none" onRequestClose={onCancel}>
            <Animated.View
                style={{
                    flex: 1,
                    backgroundColor: T.onBackground,
                    opacity: fadeAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 0.4] }),
                }}
            />
            <Pressable onPress={onCancel} style={{ position: "absolute", top: 0, bottom: 0, left: 0, right: 0 }} />

            <View style={{ position: "absolute", top: 0, bottom: 0, left: 0, right: 0, alignItems: "center", justifyContent: "center", padding: scale(16) }}>
                <Animated.View
                    style={{
                        width: "100%",
                        transform: [{ scale: scaleAnim }],
                        backgroundColor: T.elevated,
                        borderRadius: scale(16),
                        borderWidth: 1,
                        borderColor: T.border,
                        padding: scale(14),
                        shadowColor: "#000",
                        shadowOpacity: 0.15,
                        shadowRadius: 12,
                        elevation: 12,
                    }}
                >
                    <View
                        style={{
                            alignSelf: "center",
                            width: scale(48),
                            height: scale(48),
                            borderRadius: scale(12),
                            backgroundColor: T.surface,
                            borderWidth: 1,
                            borderColor: T.border,
                            alignItems: "center",
                            justifyContent: "center",
                            marginBottom: verticalScale(8),
                        }}
                    >
                        <MaterialCommunityIcons name={icon} size={moderateScale(22)} color={tone.bg} />
                    </View>

                    <Text style={{ color: T.onBackground, fontWeight: "800", fontSize: moderateScale(16), textAlign: "center" }}>
                        {title}
                    </Text>
                    {!!message && (
                        <Text style={{ color: T.muted, textAlign: "center", marginTop: verticalScale(6), lineHeight: 20 }}>
                            {message}
                        </Text>
                    )}

                    <View style={{ flexDirection: "row", marginTop: verticalScale(14), gap: scale(10) }}>
                        <TouchableOpacity
                            onPress={onCancel}
                            activeOpacity={0.9}
                            style={{
                                flex: 1,
                                height: verticalScale(44),
                                borderRadius: scale(12),
                                borderWidth: 1,
                                borderColor: T.border,
                                backgroundColor: T.surface,
                                alignItems: "center",
                                justifyContent: "center",
                                flexDirection: "row",
                            }}
                        >
                            <MaterialCommunityIcons name="close" size={moderateScale(16)} color={T.onBackground} />
                            <Text style={{ marginLeft: scale(6), fontWeight: "800", fontSize: moderateScale(13), color: T.onBackground }}>
                                {cancelLabel}
                            </Text>
                        </TouchableOpacity>

                        {/* Confirm (solid tone) */}
                        <TouchableOpacity
                            onPress={onConfirm}
                            activeOpacity={0.9}
                            style={{
                                flex: 1,
                                height: verticalScale(44),
                                borderRadius: scale(12),
                                borderWidth: 1,
                                borderColor: tone.bd,
                                backgroundColor: tone.bg,
                                alignItems: "center",
                                justifyContent: "center",
                                flexDirection: "row",
                            }}
                        >
                            <MaterialCommunityIcons name="check" size={moderateScale(16)} color={tone.fg} />
                            <Text style={{ marginLeft: scale(6), fontWeight: "800", fontSize: moderateScale(13), color: tone.fg }}>
                                {confirmLabel}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </Animated.View>
            </View>
        </Modal>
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
        backgroundColor: "#0001",
    },
    headerTitle: { fontSize: moderateScale(26), fontWeight: "800" },
    headerSubtitle: {
        fontSize: moderateScale(13),
        color: "rgba(255,255,255,0.8)",
        marginTop: verticalScale(4),
    },
    iconBtn: {
        width: scale(36),
        height: scale(36),
        borderRadius: scale(10),
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#0001",
    },

    card: {
        borderRadius: scale(16),
        borderWidth: 1,
        padding: scale(12),
        marginTop: verticalScale(10),
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 4,
    },

    profileCard: {
        borderRadius: scale(20),
        borderWidth: 1,
        padding: scale(16),
        paddingVertical: verticalScale(20),
        shadowColor: "#667eea",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.15,
        shadowRadius: 20,
        elevation: 8,
    },

    avatarContainer: {
        width: scale(100),
        height: scale(100),
        alignItems: "center",
        justifyContent: "center",
    },
    avatarGlow: {
        position: "absolute",
        width: scale(100),
        height: scale(100),
        borderRadius: scale(28),
        opacity: 0.3,
    },
    avatar: {
        width: scale(90),
        height: scale(90),
        borderRadius: scale(24),
        borderWidth: 3,
        borderColor: "#fff",
    },
    camBtn: {
        position: "absolute",
        right: scale(0),
        bottom: scale(0),
        width: scale(32),
        height: scale(32),
        borderRadius: scale(10),
        overflow: "hidden",
        shadowColor: "#667eea",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
        elevation: 6,
    },
    camBtnGradient: {
        width: "100%",
        height: "100%",
        alignItems: "center",
        justifyContent: "center",
    },
    name: {
        marginTop: verticalScale(12),
        fontWeight: "800",
        fontSize: moderateScale(18),
        letterSpacing: 0.3,
    },
    rolePill: {
        marginTop: verticalScale(8),
        alignSelf: "center",
        paddingHorizontal: scale(14),
        paddingVertical: verticalScale(8),
        borderRadius: scale(20),
        borderWidth: 1,
        flexDirection: "row",
        alignItems: "center",
        shadowColor: "#667eea",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    roleTxt: { marginLeft: scale(6), fontWeight: "700", fontSize: moderateScale(12) },

    contactRow: {
        marginTop: verticalScale(12),
        flexDirection: "row",
        alignSelf: "center",
    },

    kpiRow: {
        marginTop: verticalScale(16),
        flexDirection: "row",
        justifyContent: "space-between",
    },

    dangerBtn: {
        height: verticalScale(48),
        borderRadius: scale(14),
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "row",
        shadowColor: "#ef4444",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    dangerTxt: {
        marginLeft: scale(8),
        fontWeight: "800",
        fontSize: moderateScale(13),
    },
});

const rowStyles = StyleSheet.create({
    wrap: { flexDirection: "row", alignItems: "center", marginHorizontal: scale(8) },
    txt: { marginLeft: scale(6), fontSize: moderateScale(12), fontWeight: "700" },
});

const kpiStyles = StyleSheet.create({
    card: {
        flex: 1,
        borderRadius: scale(14),
        borderWidth: 1,
        padding: scale(12),
        marginHorizontal: scale(4),
        alignItems: "center",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 4,
    },
    iconWrap: {
        width: scale(36),
        height: scale(36),
        borderRadius: scale(10),
        alignItems: "center",
        justifyContent: "center",
        marginBottom: verticalScale(8),
    },
    value: { fontSize: moderateScale(18), fontWeight: "800" },
    label: { marginTop: verticalScale(4), fontSize: moderateScale(11), fontWeight: "600" },
});

const itemStyles = StyleSheet.create({
    row: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: scale(10),
        paddingVertical: verticalScale(12),
    },
    leftIcon: {
        width: scale(36),
        height: scale(36),
        borderRadius: scale(10),
        alignItems: "center",
        justifyContent: "center",
        marginRight: scale(10),
    },
    label: { fontWeight: "800", fontSize: moderateScale(13) },
    sub: { marginTop: verticalScale(2), fontSize: moderateScale(11) },
});
