import React, { useCallback,useState } from "react";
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
import { useTheme } from "../../../Constant/theme";
import images from "../../../Assets/Images/images.jpg"
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { logoutUser, isAuthenticated } from "../../../services/authService";
import { useFocusEffect } from "@react-navigation/native";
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
                backgroundColor={T.background}
            />
            <View style={[s.header]}>
                <Text style={[s.headerTitle, { color: T.onBackground }]}>Profile</Text>
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: scale(16), paddingBottom: verticalScale(28) }}
            >
                <View style={[s.card, { backgroundColor: T.elevated, borderColor: T.border, paddingVertical: verticalScale(16) }]}>
                    <View style={{ alignItems: "center" }}>
                        <View style={{ width: scale(88), height: scale(88) }}>
                            <Image
                                source={toImageSource(user.avatar) || images}
                                style={s.avatar}
                                resizeMode="cover"
                            />
                            <TouchableOpacity style={[s.camBtn, { backgroundColor: T.primary }]} onPress={onUploadAvatar}>
                                <MaterialCommunityIcons name="camera" size={moderateScale(16)} color={T.onPrimary} />
                            </TouchableOpacity>

                        </View>

                        <Text style={[s.name, { color: T.onBackground }]}>{user.name}</Text>
                        <View style={[s.rolePill, { backgroundColor: T.chipBg, borderColor: T.border }]}>
                            <MaterialCommunityIcons name="shield-account" size={moderateScale(14)} color={T.chipText} />
                            <Text style={[s.roleTxt, { color: T.chipText }]}>{user.role}</Text>
                        </View>

                        <View style={s.contactRow}>
                            <RowIconText icon="email-outline" text={user.email} T={T} />
                            <RowIconText icon="phone" text={user.phone} T={T} />
                        </View>
                    </View>

                    <View style={s.kpiRow}>
                        <Kpi C={T} icon="home-analytics" label="Listings" value={stats.listings} tint={T.info} />
                        <Kpi C={T} icon="check-decagram" label="Published" value={stats.published} tint={T.success} />
                        <Kpi C={T} icon="file-document-edit" label="Drafts" value={stats.drafts} tint={T.warning} />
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

function Kpi({ C, icon, label, value, tint }) {
    return (
        <View style={[kpiStyles.card, { backgroundColor: C.surface, borderColor: C.border }]}>
            <View style={[kpiStyles.iconWrap, { backgroundColor: C.surface }]}>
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
    headerTitle: { fontSize: moderateScale(16), fontWeight: "800" },

    card: {
        borderRadius: scale(12),
        borderWidth: 1,
        padding: scale(12),
        marginTop: verticalScale(10),
    },

    avatar: {
        width: scale(88),
        height: scale(88),
        borderRadius: scale(22),
        borderWidth: 2,
        borderColor: "#00000010",
    },
    camBtn: {
        position: "absolute",
        right: scale(-4),
        bottom: scale(-4),
        width: scale(30),
        height: scale(30),
        borderRadius: scale(8),
        alignItems: "center",
        justifyContent: "center",
        elevation: 3,
    },
    name: { marginTop: verticalScale(10), fontWeight: "800", fontSize: moderateScale(16) },
    rolePill: {
        marginTop: verticalScale(6),
        alignSelf: "center",
        paddingHorizontal: scale(10),
        paddingVertical: verticalScale(6),
        borderRadius: scale(16),
        borderWidth: 1,
        flexDirection: "row",
        alignItems: "center",
    },
    roleTxt: { marginLeft: scale(6), fontWeight: "700", fontSize: moderateScale(12) },

    contactRow: {
        marginTop: verticalScale(10),
        flexDirection: "row",
        alignSelf: "center",
    },

    kpiRow: {
        marginTop: verticalScale(12),
        flexDirection: "row",
        justifyContent: "space-between",
    },

    dangerBtn: {
        height: verticalScale(44),
        borderRadius: scale(12),
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "row",
    },
    dangerTxt: {
        marginLeft: scale(8),
        fontWeight: "800",
        fontSize: moderateScale(12),
    },
});

const rowStyles = StyleSheet.create({
    wrap: { flexDirection: "row", alignItems: "center", marginHorizontal: scale(6) },
    txt: { marginLeft: scale(6), fontSize: moderateScale(12), fontWeight: "700" },
});

const kpiStyles = StyleSheet.create({
    card: {
        flex: 1,
        borderRadius: scale(12),
        borderWidth: 1,
        padding: scale(10),
        marginHorizontal: scale(4),
        alignItems: "center",
    },
    iconWrap: {
        width: scale(30),
        height: scale(30),
        borderRadius: scale(8),
        alignItems: "center",
        justifyContent: "center",
        marginBottom: verticalScale(6),
    },
    value: { fontSize: moderateScale(16), fontWeight: "800" },
    label: { marginTop: verticalScale(2), fontSize: moderateScale(11), fontWeight: "600" },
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
