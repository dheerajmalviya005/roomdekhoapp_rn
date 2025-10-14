import React, { useMemo, useRef, useState } from "react";
import {
    SafeAreaView,
    View,
    Text,
    Image,
    TouchableOpacity,
    Switch,
    StyleSheet,
    StatusBar,
    Animated,
    ScrollView,
    Platform,
    Pressable,
    Easing,
    Modal
} from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { useTheme } from "../../Constant/theme";
import { launchCamera, launchImageLibrary } from "react-native-image-picker";
import { logoutUser, isAuthenticated } from "../../services/authService";
import { useFocusEffect } from "@react-navigation/native";
const toImg = (val, fallback) => {
    if (!val) return fallback ? { uri: fallback } : null;
    if (typeof val === "number") return val;
    if (typeof val === "string") return { uri: val };
    if (val?.uri) return { uri: val.uri };
    return fallback ? { uri: fallback } : null;
};

export default function TenantProfileScreen({ navigation }) {
    const { theme: T, themeName } = useTheme();
    const [pickerOpen, setPickerOpen] = useState(false);
    const [showLogout, setShowLogout] = useState(false);
    const [showDelete, setShowDelete] = useState(false);

    const [profile, setProfile] = useState({
        name: "Riya Sharma",
        course: "BSc Computer Science",
        university: "ABC University, London",
        email: "riya.sharma@example.com",
        phone: "+44 7712 345678",
        avatar:
            "https://images.unsplash.com/photo-1554151228-14d9def656e4?q=80&w=200&auto=format&fit=crop",
        cover:
            "https://images.unsplash.com/photo-1524234107056-1c1f7a4c3b2d?q=80&w=1400&auto=format&fit=crop",
        verified: 0.6,
        prefs: ["Ensuite", "Gym", "Laundry"],
        budgetMin: 750,
        budgetMax: 1000,
        city: "London",
    });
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

    const [notify, setNotify] = useState(true);
    const [darkAmoled, setDarkAmoled] = useState(false);

    const SCROLL_H = verticalScale(220);
    const scrollY = useRef(new Animated.Value(0)).current;

    const coverH = scrollY.interpolate({
        inputRange: [0, SCROLL_H],
        outputRange: [verticalScale(10), verticalScale(30)],
        extrapolate: "clamp",
    });
    const titleOpacity = scrollY.interpolate({
        inputRange: [0, verticalScale(60), verticalScale(120)],
        outputRange: [0, 0.3, 1],
        extrapolate: "clamp",
    });

    const kpis = useMemo(
        () => [
            { icon: "heart-outline", label: "Wishlist", value: 18, tint: T.info },
            { icon: "calendar-check", label: "Visits", value: 4, tint: T.success },
            { icon: "file-check-outline", label: "Bookings", value: 1, tint: T.primary },
        ],
        [T]
    );

    const ACHIEVEMENTS = [
        { id: "a1", icon: "star-outline", label: "Early Bird" },
        { id: "a2", icon: "handshake-outline", label: "Verified" },
        { id: "a3", icon: "clock-check-outline", label: "On-Time" },
        { id: "a4", icon: "shield-check-outline", label: "Secure Payer" },
    ];

    const DOCS = [
        { id: "d1", name: "Passport.pdf", status: "Verified" },
        { id: "d2", name: "University Offer.pdf", status: "Pending" },
    ];

    const editProfile = () => navigation?.navigate?.("EditProfile");
    const openWishlist = () => navigation?.navigate?.("Wishlist");
    const openVisits = () => navigation?.navigate?.("Visits");
    const openBookings = () => navigation?.navigate?.("Bookings");
    const onUploadAvatar = () => {
        setPickerOpen(true);
    };

    const onLogout = () => setShowLogout(true);
    const onDelete = () => setShowDelete(true);
    const pickImage = async (source, setProfile) => {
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
                setProfile(prev => ({ ...prev, avatar: asset.uri }));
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

            <Animated.View style={[styles.coverWrap, { height: coverH }]}>
                <Image
                    source={
                        toImg(
                            profile.cover,
                            "https://images.unsplash.com/photo-1524234107056-1c1f7a4c3b2d?q=80&w=1400&auto=format&fit=crop"
                        ) || undefined
                    }
                    style={styles.coverImg}
                    resizeMode="cover"
                />
                <View style={[styles.headerBar]}>

                    <Animated.Text
                        numberOfLines={1}
                        style={[
                            styles.headerTitle,
                            {
                                color: T.onBackground,
                                opacity: titleOpacity,
                            },
                        ]}
                    >
                        {profile.name}
                    </Animated.Text>


                </View>
            </Animated.View>

            <Animated.ScrollView
                showsVerticalScrollIndicator={false}
                scrollEventThrottle={16}
                contentContainerStyle={{ paddingBottom: verticalScale(28) }}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                    { useNativeDriver: false }
                )}
            >

                <View style={[styles.card, { backgroundColor: T.elevated, borderColor: T.border, }]}>
                    <View style={{ alignItems: "center" }}>
                        <View style={{ width: scale(100), height: scale(100) }}>
                            <Image
                                source={
                                    toImg(
                                        profile.avatar,
                                        "https://images.unsplash.com/photo-1554151228-14d9def656e4?q=80&w=200&auto=format&fit=crop"
                                    ) || undefined
                                }
                                style={styles.avatar}
                                resizeMode="cover"
                            />
                            <TouchableOpacity
                                style={[styles.camBtn, { backgroundColor: T.primary }]}
                                onPress={onUploadAvatar}
                            >
                                <MaterialCommunityIcons
                                    name="camera"
                                    size={moderateScale(16)}
                                    color={T.onPrimary}
                                />
                            </TouchableOpacity>
                        </View>

                        <Text style={[styles.name, { color: T.onBackground }]}>
                            {profile.name}
                        </Text>
                        <View
                            style={[
                                styles.tagPill,
                                { backgroundColor: T.chipBg, borderColor: T.border },
                            ]}
                        >
                            <MaterialCommunityIcons
                                name="school-outline"
                                size={moderateScale(14)}
                                color={T.chipText}
                            />
                            <Text style={[styles.tagTxt, { color: T.chipText }]} numberOfLines={1}>
                                {profile.university}
                            </Text>
                        </View>

                        <Text
                            style={{
                                marginTop: verticalScale(6),
                                color: T.muted,
                                fontWeight: "700",
                            }}
                        >
                            {profile.course}
                        </Text>

                        <View
                            style={[
                                styles.verifyCard,
                                { backgroundColor: T.surface, borderColor: T.border },
                            ]}
                        >
                            <View style={{ flexDirection: "row", alignItems: "center" }}>
                                <MaterialCommunityIcons
                                    name="shield-check-outline"
                                    size={moderateScale(16)}
                                    color={T.info}
                                />
                                <Text
                                    style={{
                                        marginLeft: scale(6),
                                        color: T.onBackground,
                                        fontWeight: "800",
                                    }}
                                >
                                    Profile verification
                                </Text>
                            </View>
                            <View style={[styles.progressBar, { backgroundColor: T.chipBg }]}>
                                <View
                                    style={[
                                        styles.progressFill,
                                        { width: `${Math.round(profile.verified * 100)}%`, backgroundColor: T.info },
                                    ]}
                                />
                            </View>
                            <Text style={{ color: T.muted, fontWeight: "700" }}>
                                {Math.round(profile.verified * 100)}% complete
                            </Text>
                        </View>
                    </View>

                    <View style={styles.kpiRow}>
                        {kpis.map((k) => (
                            <View
                                key={k.label}
                                style={[
                                    styles.kpi,
                                    { backgroundColor: T.surface, borderColor: T.border },
                                ]}
                            >
                                <View
                                    style={[
                                        styles.kpiIconWrap,
                                        { backgroundColor: T.surface },
                                    ]}
                                >
                                    <MaterialCommunityIcons
                                        name={k.icon}
                                        size={moderateScale(18)}
                                        color={k.tint}
                                    />
                                </View>
                                <Text style={[styles.kpiValue, { color: T.onBackground }]}>
                                    {k.value}
                                </Text>
                                <Text style={[styles.kpiLabel, { color: T.muted }]}>{k.label}</Text>
                            </View>
                        ))}
                    </View>

                    <View style={styles.quickRow}>
                        <GhostBtn T={T} icon="heart-outline" label="Wishlist" onPress={openWishlist} />
                        <GhostBtn T={T} icon="calendar-check" label="Visits" onPress={openVisits} />
                        <GhostBtn T={T} icon="file-check-outline" label="Bookings" onPress={openBookings} />
                    </View>
                </View>

                <Section T={T} title="Contact">
                    <RowIconText T={T} icon="email-outline" text={profile.email} />
                    <RowIconText T={T} icon="phone" text={profile.phone} last />
                </Section>

                <Section T={T} title="Preferences">
                    <PrefRow
                        T={T}
                        icon="cash"
                        label="Budget"
                        value={`£${profile.budgetMin} – £${profile.budgetMax} / mo`}
                    />
                    <PrefRow T={T} icon="map-marker" label="City" value={profile.city} />
                    <View style={{ paddingHorizontal: scale(12), paddingVertical: verticalScale(8) }}>
                        <Text style={{ color: T.muted, fontWeight: "700", marginBottom: verticalScale(8) }}>
                            Amenities
                        </Text>
                        <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                            {profile.prefs.map((p) => (
                                <View
                                    key={p}
                                    style={[
                                        styles.chip,
                                        { backgroundColor: T.surface, borderColor: T.border },
                                    ]}
                                >
                                    <Text style={{ color: T.onBackground, fontWeight: "800", fontSize: moderateScale(12) }}>
                                        {p}
                                    </Text>
                                </View>
                            ))}
                        </View>
                    </View>
                </Section>

                <Section T={T} title="Achievements">
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{ alignItems: 'center', paddingHorizontal: scale(10), paddingBottom: verticalScale(10) }}
                    >
                        {ACHIEVEMENTS.map((a) => (
                            <View
                                key={a.id}
                                style={[
                                    styles.achCard,
                                    { backgroundColor: T.surface, borderColor: T.border },
                                ]}
                            >
                                <MaterialCommunityIcons
                                    name={a.icon}
                                    size={moderateScale(18)}
                                    color={T.primary}
                                />
                                <Text
                                    style={{
                                        marginTop: verticalScale(6),
                                        color: T.onBackground,
                                        fontWeight: "800",
                                    }}
                                >
                                    {a.label}
                                </Text>
                            </View>
                        ))}
                    </ScrollView>
                </Section>

                <Section T={T} title="Documents">
                    {DOCS.map((d, i) => (
                        <DocRow
                            key={d.id}
                            T={T}
                            name={d.name}
                            status={d.status}
                            last={i === DOCS.length - 1}
                        />
                    ))}
                </Section>

                <Section T={T} title="App & Account">
                    <ListItem
                        T={T}
                        icon="account-edit"
                        label="Edit Profile"
                        onPress={editProfile}
                        last
                    />
                    <ListItem
                        T={T}
                        icon="shield-lock-outline"
                        label="Privacy & security"
                        onPress={() => navigation?.navigate?.("Privacy")}
                    />
                    <ListItem
                        T={T}
                        icon="bell-outline"
                        label="Notifications"
                        right={
                            <Switch
                                value={notify}
                                onValueChange={setNotify}
                                thumbColor={notify ? T.onPrimary : undefined}
                                trackColor={{ true: T.primary, false: T.disabled }}
                            />
                        }
                    />
                    <ListItem
                        T={T}
                        icon="theme-light-dark"
                        label="AMOLED dark"
                        sub="Extra-deep dark theme"
                        right={
                            <Switch
                                value={darkAmoled}
                                onValueChange={setDarkAmoled}
                                thumbColor={darkAmoled ? T.onPrimary : undefined}
                                trackColor={{ true: T.primary, false: T.disabled }}
                            />
                        }
                    />


                </Section>

                <View style={[styles.card, { backgroundColor: T.elevated, borderColor: T.border }]}>
                    <TouchableOpacity style={[styles.dangerBtn, { backgroundColor: T.surface }]} onPress={onLogout}>
                        <MaterialCommunityIcons name="logout" size={moderateScale(16)} color={T.error} />
                        <Text style={[styles.dangerTxt, { color: T.error }]}>Logout</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.dangerBtn, { backgroundColor: T.surface, marginTop: verticalScale(8) }]} onPress={onDelete}>
                        <MaterialCommunityIcons name="delete-outline" size={moderateScale(16)} color={T.error} />
                        <Text style={[styles.dangerTxt, { color: T.error }]}>Delete account</Text>
                    </TouchableOpacity>
                </View>
            </Animated.ScrollView>

            <PhotoSourceSheet
                open={pickerOpen}
                onClose={() => setPickerOpen(false)}
                T={T}
                onPickCamera={() => { setPickerOpen(false); pickImage('camera', setProfile); }}
                onPickGallery={() => { setPickerOpen(false); pickImage('gallery', setProfile); }}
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

function Section({ T, title, children }) {
    return (
        <View style={{ marginTop: verticalScale(12) }}>
            <Text
                style={{
                    color: T.onBackground,
                    fontWeight: "800",
                    fontSize: moderateScale(14),
                    marginBottom: verticalScale(8),
                    paddingHorizontal: scale(16),
                }}
            >
                {title}
            </Text>
            <View
                style={[
                    styles.card,
                    { backgroundColor: T.elevated, borderColor: T.border, paddingVertical: 0 },
                ]}
            >
                {children}
            </View>
        </View>
    );
}

function RowIconText({ T, icon, text, last }) {
    return (
        <View
            style={[
                itemStyles.row,
                { borderBottomWidth: last ? 0 : 1, borderBottomColor: T.border },
            ]}
        >
            <View style={[itemStyles.leftIcon, { backgroundColor: T.surface }]}>
                <MaterialCommunityIcons name={icon} size={moderateScale(18)} color={T.onBackground} />
            </View>
            <Text style={[itemStyles.label, { color: T.onBackground }]} numberOfLines={1}>
                {text}
            </Text>
        </View>
    );
}

function PrefRow({ T, icon, label, value, last }) {
    return (
        <View
            style={[
                itemStyles.row,
                {
                    borderBottomWidth: last ? 0 : 1,
                    borderBottomColor: T.border,
                },
            ]}
        >
            <View style={[itemStyles.leftIcon, { backgroundColor: T.surface }]}>
                <MaterialCommunityIcons name={icon} size={moderateScale(18)} color={T.onBackground} />
            </View>
            <View style={{ flex: 1 }}>
                <Text style={[itemStyles.label, { color: T.onBackground }]}>{label}</Text>
                <Text style={[itemStyles.sub, { color: T.muted }]} numberOfLines={1}>
                    {value}
                </Text>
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

function GhostBtn({ T, icon, label, onPress }) {
    return (
        <TouchableOpacity
            onPress={onPress}
            style={[styles.ghostBtn, { borderColor: T.border, backgroundColor: T.surface }]}
            activeOpacity={0.9}
        >
            <MaterialCommunityIcons name={icon} size={moderateScale(16)} color={T.onBackground} />
            <Text style={{ marginLeft: scale(6), color: T.onBackground, fontWeight: "800", fontSize: moderateScale(12) }}>
                {label}
            </Text>
        </TouchableOpacity>
    );
}

function DocRow({ T, name, status, last }) {
    const ok = status === "Verified";
    const tint = ok ? T.success : T.warning;
    const icon = ok ? "check-decagram-outline" : "clock-outline";
    return (
        <View
            style={[
                itemStyles.row,
                { borderBottomWidth: last ? 0 : 1, borderBottomColor: T.border },
            ]}
        >
            <View style={[itemStyles.leftIcon, { backgroundColor: T.surface }]}>
                <MaterialCommunityIcons name="file-document-outline" size={moderateScale(18)} color={T.onBackground} />
            </View>
            <View style={{ flex: 1 }}>
                <Text style={[itemStyles.label, { color: T.onBackground }]} numberOfLines={1}>
                    {name}
                </Text>
                <View style={{ flexDirection: "row", alignItems: "center", marginTop: verticalScale(2) }}>
                    <MaterialCommunityIcons name={icon} size={moderateScale(14)} color={tint} />
                    <Text style={{ marginLeft: scale(6), color: tint, fontWeight: "800", fontSize: moderateScale(11) }}>
                        {status}
                    </Text>
                </View>
            </View>
            <TouchableOpacity
                style={[
                    styles.docBtn,
                    {
                        backgroundColor: T.accent,
                        flexDirection: 'row',
                        alignItems: 'center',
                    },
                ]}
            >
                <MaterialCommunityIcons
                    name="cloud-upload-outline"
                    size={moderateScale(16)}
                    color={T.onPrimary}
                />
                <Text
                    style={{
                        marginLeft: scale(6),
                        color: T.onPrimary,
                        fontWeight: '800',
                        fontSize: moderateScale(12),
                    }}
                >
                    {ok ? 'Replace' : 'Upload'}
                </Text>
            </TouchableOpacity>

        </View>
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
const styles = StyleSheet.create({
    coverWrap: {
        overflow: "hidden",
        borderBottomLeftRadius: scale(0),
        borderBottomRightRadius: scale(0),
    },
    coverImg: {
        ...StyleSheet.absoluteFillObject,
    },
    headerBar: {
        position: "absolute",
        top: Platform.OS === "android" ? verticalScale(8) : verticalScale(6),
        left: scale(16),
        right: scale(16),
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
    headerTitle: {
        flex: 1,
        fontWeight: "800",
        fontSize: moderateScale(14),
        marginHorizontal: scale(8),
    },

    card: {
        borderRadius: scale(14),
        borderWidth: 1,
        padding: scale(12),
        marginHorizontal: scale(16),
        marginTop: verticalScale(10),
    },
    avatar: {
        width: scale(100),
        height: scale(100),
        borderRadius: scale(28),
        borderWidth: 2,
        borderColor: "#00000014",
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
    name: { marginTop: verticalScale(10), fontWeight: "800", fontSize: moderateScale(18) },

    tagPill: {
        marginTop: verticalScale(6),
        paddingHorizontal: scale(10),
        paddingVertical: verticalScale(6),
        borderRadius: scale(16),
        borderWidth: 1,
        flexDirection: "row",
        alignItems: "center",
    },
    tagTxt: { marginLeft: scale(6), fontWeight: "700", fontSize: moderateScale(12), maxWidth: scale(220) },

    verifyCard: {
        marginTop: verticalScale(10),
        width: "100%",
        borderRadius: scale(12),
        borderWidth: 1,
        padding: scale(10),
    },
    progressBar: {
        marginVertical: verticalScale(8),
        height: verticalScale(8),
        borderRadius: scale(8),
        overflow: "hidden",
    },
    progressFill: {
        height: "100%",
        borderRadius: scale(8),
    },

    kpiRow: {
        marginTop: verticalScale(12),
        flexDirection: "row",
        justifyContent: "space-between",
    },
    kpi: {
        flex: 1,
        borderRadius: scale(12),
        borderWidth: 1,
        padding: scale(10),
        marginHorizontal: scale(4),
        alignItems: "center",
    },
    kpiIconWrap: {
        width: scale(30),
        height: scale(30),
        borderRadius: scale(8),
        alignItems: "center",
        justifyContent: "center",
        marginBottom: verticalScale(6),
    },
    kpiValue: { fontSize: moderateScale(16), fontWeight: "800" },
    kpiLabel: { marginTop: verticalScale(2), fontSize: moderateScale(11), fontWeight: "600" },

    quickRow: {
        marginTop: verticalScale(10),
        flexDirection: "row",
        justifyContent: "space-between",
    },
    ghostBtn: {
        flex: 1,
        height: verticalScale(40),
        borderRadius: scale(12),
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

    achCard: {
        width: scale(100),
        borderRadius: scale(12),
        borderWidth: 1,
        padding: scale(5),
        marginRight: scale(10),
        alignItems: "center",
        justifyContent: "center",
        marginTop: 15
    },
    docBtn: {
        height: verticalScale(26),
        borderRadius: scale(10),
        paddingHorizontal: scale(8),
        flexDirection: 'row',
        alignItems: 'center',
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

const itemStyles = StyleSheet.create({
    row: {
        paddingHorizontal: scale(12),
        paddingVertical: verticalScale(12),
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
    label: { fontWeight: "800", fontSize: moderateScale(13) },
    sub: { marginTop: verticalScale(2), fontSize: moderateScale(11) },
});

