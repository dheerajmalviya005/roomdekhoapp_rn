import React, { useMemo, useRef, useState, useEffect } from "react";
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
    Modal,
    Alert,
    BackHandler
} from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { useTheme } from "../../Constant/theme";
import { launchCamera, launchImageLibrary } from "react-native-image-picker";
import { logoutUser, isAuthenticated, getAccessToken } from "../../services/authService";
import { useFocusEffect } from "@react-navigation/native";

import {
    getMyProfile,
    uploadAvatar,
    uploadUserDoc,
    deleteUserDoc,
    computeVerification,
} from "../../services/TenantService";
import FastImage from "react-native-fast-image";
const TAB_BAR_SPACE = verticalScale(70);

const toImg = (val, fallback) => {
    if (!val) return fallback ? { uri: fallback } : null;
    if (typeof val === "number") return val;
    if (typeof val === "string") return { uri: val };
    if (val?.uri) return { uri: val.uri };
    return fallback ? { uri: fallback } : null;
};

const normalizeSrc = (src) => {
    if (!src) return null;
    if (typeof src === "string") return { uri: src };
    if (typeof src === "object" && src.uri) return src;
    return null;
};




export default function TenantProfileScreen({ navigation }) {
    const { theme: T, themeName } = useTheme();
    const [pickerOpen, setPickerOpen] = useState(false);
    const [showLogout, setShowLogout] = useState(false);
    const [showDelete, setShowDelete] = useState(false);
    const [authExpired, setAuthExpired] = useState(false);

    const [preview, setPreview] = useState({ url: null, kind: null });
    const [confirmDelete, setConfirmDelete] = useState({ open: false, kind: null });

    const [profile, setProfile] = useState({
        name: "Riya Sharma",
        email: "riya.sharma@example.com",
        phone: "+44 7712 345678",
        avatar:
            "https://images.unsplash.com/photo-1554151228-14d9def656e4?q=80&w=200&auto=format&fit=crop",
        cover:
            "https://images.unsplash.com/photo-1524234107056-1c1f7a4c3b2d?q=80&w=1400&auto=format&fit=crop",
        prefs: ["Ensuite", "Gym", "Laundry"],
        budgetMin: 750,
        budgetMax: 1000,
        city: "London",
        docs: {
            aadhaarFront: null,
            aadhaarBack: null,
            pan: null,
        },
        verified: 0.6,
    });

    const slog = (...a) => console.log("[TenantProfileScreen]", ...a);

    useFocusEffect(
        React.useCallback(() => {
            let active = true;
            (async () => {
                const ok = await isAuthenticated();
                if (active && !ok) {
                    navigation.reset({ index: 0, routes: [{ name: "LoginAuthentication" }] });
                }
            })();
            return () => {
                active = false;
            };
        }, [navigation])
    );

    useEffect(() => {
        let mounted = true;
        (async () => {
            try {
                slog("Fetching profile...");
                const mapped = await getMyProfile(profile, { debug: false });
                slog("getMyProfile ->", mapped);
                if (!mounted) return;
                if (mapped && mapped.__unauthorized) {
                    setAuthExpired(true);
                    return;
                }
                if (mapped) setProfile(mapped);
            } catch (e) { slog("getMyProfile EX:", e); }
        })();
        return () => { mounted = false; };
    }, []);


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

    const editProfile = () => navigation?.navigate?.("EditProfile");
    const openWishlist = () => navigation?.navigate?.("Wishlist");
    const openVisits = () => navigation?.navigate?.("Visits");
    const openBookings = () => navigation?.navigate?.("Bookings");

    const onUploadAvatar = () => setPickerOpen(true);
    const onLogout = () => setShowLogout(true);
    const onDelete = () => setShowDelete(true);
    const [openDocs, setOpenDocs] = useState({ aadhaar: false, pan: false });

    const toggleAadhaar = () =>
        setOpenDocs(s => ({ aadhaar: !s.aadhaar, pan: false }));

    const togglePan = () =>
        setOpenDocs(s => ({ aadhaar: false, pan: !s.pan }));


    const pickImage = async (source, setProfileCb, docKind) => {
        try {
            slog("pickImage start", { source, docKind });

            const commonOpts = {
                mediaType: "photo",
                selectionLimit: 2,
                maxWidth: 1024,
                maxHeight: 1024,
                quality: 0.8,
                includeBase64: false,
            };

            const result =
                source === "camera"
                    ? await launchCamera({ ...commonOpts, cameraType: "front", saveToPhotos: false })
                    : await launchImageLibrary(commonOpts);

            slog("picker result:", {
                didCancel: result?.didCancel,
                errorCode: result?.errorCode,
                errorMessage: result?.errorMessage,
                assetsCount: result?.assets?.length || 0,
            });

            if (result?.didCancel) return;
            if (result?.errorCode) {
                slog("picker error:", result.errorCode, result.errorMessage);
                Alert.alert("Error", result.errorMessage || result.errorCode);
                return;
            }

            const asset = result?.assets?.[0];
            slog("picked asset:", asset);

            if (!asset?.uri) {
                Alert.alert("Oops", "Couldn't get the selected image.");
                return;
            }

            if (!docKind) {
                const uploaded = await uploadAvatar(asset.uri);
                slog("uploadAvatar ->", uploaded);

                setProfileCb(prev => {
                    const next = { ...prev, avatar: uploaded.url };
                    next.verified = computeVerification(next);
                    slog("profile after avatar upload:", { avatar: next.avatar, verified: next.verified });
                    return next;
                });
            } else {
                const uploaded = await uploadUserDoc(docKind, asset.uri);
                slog("uploadUserDoc ->", docKind, uploaded);

                setProfileCb(prev => {
                    const docs = { ...(prev.docs || {}) };
                    docs[docKind] = uploaded.url;

                    const next = { ...prev, docs };
                    next.verified = computeVerification(next);
                    slog("profile after doc upload:", { docs: next.docs, verified: next.verified });
                    return next;
                });
            }
        } catch (e) {
            slog("pickImage ERROR:", e?.message || e);
            Alert.alert("Error", String(e?.message || e));
        }
    };


    const openPreview = (kind) => {
        const url = profile?.docs?.[kind];
        if (!url) return;
        setPreview({ url, kind });
    };

    const requestDeleteDoc = (kind) => {
        slog("requestDeleteDoc:", kind);
        setPreview({ url: null, kind: null });
        setConfirmDelete({ open: true, kind });
    };

    const doDeleteDoc = async () => {
        const kind = confirmDelete.kind;
        slog("doDeleteDoc:", kind);
        setConfirmDelete({ open: false, kind: null });
        if (!kind) return;

        try {
            await deleteUserDoc(kind);
            setProfile(prev => {
                const docs = { ...(prev.docs || {}) };

                if (kind === "pan") {
                    docs.pan = null;
                } else if (kind === "aadhaarFront") {
                    docs.aadhaarFront = null;
                } else if (kind === "aadhaarBack") {
                    docs.aadhaarBack = null;
                }

                const next = { ...prev, docs };
                next.verified = computeVerification(next);
                slog("profile after delete:", next);
                return next;
            });
        } catch (e) {
            slog("doDeleteDoc ERROR:", e?.message || e);
            Alert.alert("Error", String(e?.message || e));
        }
    };



    const verificationPc = Math.round((profile?.verified || 0) * 100);

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: T.background }}>
            <StatusBar barStyle={themeName === "dark" ? "light-content" : "dark-content"} backgroundColor={T.background} />

            <Animated.View style={[styles.coverWrap, { height: coverH }]}>
                <FastImage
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
                contentContainerStyle={{
                    paddingBottom: TAB_BAR_SPACE + verticalScale(16),
                }}
                onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: false })}
            >
                <View style={[styles.card, { backgroundColor: T.elevated, borderColor: T.border }]}>
                    <View style={{ alignItems: "center" }}>
                        <View style={{ width: scale(100), height: scale(100) }}>
                            <FastImage
                                source={
                                    toImg(
                                        profile.avatar,
                                        "https://images.unsplash.com/photo-1554151228-14d9def656e4?q=80&w=200&auto=format&fit=crop"
                                    ) || undefined
                                }
                                style={styles.avatar}
                                resizeMode="cover"
                            />
                            <TouchableOpacity style={[styles.camBtn, { backgroundColor: T.primary }]} onPress={onUploadAvatar}>
                                <MaterialCommunityIcons name="camera" size={moderateScale(16)} color={T.onPrimary} />
                            </TouchableOpacity>
                        </View>

                        <Text style={[styles.name, { color: T.onBackground }]}>{profile.name}</Text>

                        <View style={[styles.verifyCard, { backgroundColor: T.surface, borderColor: T.border }]}>
                            <View style={{ flexDirection: "row", alignItems: "center" }}>
                                <MaterialCommunityIcons name="shield-check-outline" size={moderateScale(16)} color={T.info} />
                                <Text style={{ marginLeft: scale(6), color: T.onBackground, fontWeight: "800" }}>Profile verification</Text>
                            </View>
                            <View style={[styles.progressBar, { backgroundColor: T.chipBg }]}>
                                <View style={[styles.progressFill, { width: `${verificationPc}%`, backgroundColor: T.info }]} />
                            </View>
                            <Text style={{ color: T.muted, fontWeight: "700" }}>{verificationPc}% complete</Text>
                        </View>
                    </View>

                    <View style={styles.kpiRow}>
                        {kpis.map((k) => (
                            <View key={k.label} style={[styles.kpi, { backgroundColor: T.surface, borderColor: T.border }]}>
                                <View style={[styles.kpiIconWrap, { backgroundColor: T.surface }]}>
                                    <MaterialCommunityIcons name={k.icon} size={moderateScale(18)} color={k.tint} />
                                </View>
                                <Text style={[styles.kpiValue, { color: T.onBackground }]}>{k.value}</Text>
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
                    <RowIconText T={T} icon="phone" text={profile.phone || "Add phone"} last />
                </Section>

                <Section T={T} title="Preferences">
                    <PrefRow T={T} icon="cash" label="Budget" value={`£${profile.budgetMin} – £${profile.budgetMax} / mo`} />
                    <PrefRow T={T} icon="map-marker" label="City" value={profile.city || "Add city"} />
                    <View style={{ paddingHorizontal: scale(12), paddingVertical: verticalScale(8) }}>
                        <Text style={{ color: T.muted, fontWeight: "700", marginBottom: verticalScale(8) }}>Amenities</Text>
                        <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                            {(profile.prefs || []).map((p) => (
                                <View key={p} style={[styles.chip, { backgroundColor: T.surface, borderColor: T.border }]}>
                                    <Text style={{ color: T.onBackground, fontWeight: "800", fontSize: moderateScale(12) }}>{p}</Text>
                                </View>
                            ))}
                            {(!profile.prefs || profile.prefs.length === 0) && (
                                <Text style={{ color: T.muted, fontWeight: "700" }}>Add amenities</Text>
                            )}
                        </View>
                    </View>
                </Section>

                <Section T={T} title="Achievements">
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{ alignItems: "center", paddingHorizontal: scale(10), paddingBottom: verticalScale(10) }}
                    >
                        {ACHIEVEMENTS.map((a) => (
                            <View key={a.id} style={[styles.achCard, { backgroundColor: T.surface, borderColor: T.border }]}>
                                <MaterialCommunityIcons name={a.icon} size={moderateScale(18)} color={T.primary} />
                                <Text style={{ marginTop: verticalScale(6), color: T.onBackground, fontWeight: "800" }}>{a.label}</Text>
                            </View>
                        ))}
                    </ScrollView>
                </Section>

                <Section T={T} title="Documents">
                    <DocRow
                        T={T}
                        name="Aadhaar"
                        status={profile.docs?.aadhaarFront || profile.docs?.aadhaarBack ? "Verified" : "Pending"}
                        last={false}
                        rightSlot={
                            <View style={{ flexDirection: "row", gap: scale(8) }}>
                                <SmallBtn
                                    T={T}
                                    icon="camera-plus-outline"
                                    label={
                                        openDocs.aadhaar
                                            ? "Hide"
                                            : (profile.docs?.aadhaarFront || profile.docs?.aadhaarBack ? "Replace" : "Upload")
                                    }
                                    onPress={toggleAadhaar}
                                />
                            </View>
                        }
                    />

                    {openDocs.aadhaar && (
                        <ThumbRow
                            T={T}
                            items={[
                                { label: "Front", url: profile.docs?.aadhaarFront, kind: "aadhaarFront" },
                                { label: "Back", url: profile.docs?.aadhaarBack, kind: "aadhaarBack" },
                            ]}
                            onTap={(kind) => openPreview(kind)}
                            onAdd={(kind) => pickImage("gallery", setProfile, kind)}
                            onDelete={(kind) => requestDeleteDoc(kind)}
                        />
                    )}

                    <DocRow
                        T={T}
                        name="PAN"
                        status={profile.docs?.pan ? "Verified" : "Pending"}
                        last={true}
                        rightSlot={
                            <SmallBtn
                                T={T}
                                icon="cloud-upload-outline"
                                label={openDocs.pan ? "Hide" : (profile.docs?.pan ? "Replace" : "Upload")}
                                onPress={togglePan}
                            />
                        }
                    />

                    {openDocs.pan && (
                        <ThumbRow
                            T={T}
                            items={[{ label: "PAN", url: profile.docs?.pan, kind: "pan" }]}
                            onTap={(kind) => { slog("thumb tap:", kind); openPreview(kind); }}
                            onAdd={(kind) => { slog("thumb add:", kind); pickImage("gallery", setProfile, kind); }}
                            onDelete={(kind) => { slog("thumb delete:", kind); requestDeleteDoc(kind); }}
                        />

                    )}

                </Section>

                <Section T={T} title="App & Account">
                    <ListItem T={T} icon="account-edit" label="Edit Profile" onPress={editProfile} last />
                    <ListItem T={T} icon="shield-lock-outline" label="Privacy & security" onPress={() => navigation?.navigate?.("Privacy")} />
                    <ListItem
                        T={T}
                        icon="bell-outline"
                        label="Notifications"
                        right={<Switch value={notify} onValueChange={setNotify} thumbColor={notify ? T.onPrimary : undefined} trackColor={{ true: T.primary, false: T.disabled }} />}
                    />
                    <ListItem
                        T={T}
                        icon="theme-light-dark"
                        label="AMOLED dark"
                        sub="Extra-deep dark theme"
                        right={<Switch value={darkAmoled} onValueChange={setDarkAmoled} thumbColor={darkAmoled ? T.onPrimary : undefined} trackColor={{ true: T.primary, false: T.disabled }} />}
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
                onPickCamera={() => {
                    setPickerOpen(false);
                    pickImage("camera", setProfile);
                }}
                onPickGallery={() => {
                    setPickerOpen(false);
                    pickImage("gallery", setProfile);
                }}
            />

            <ImagePreviewModal
                open={!!preview.url}
                url={preview.url}
                T={T}
                onClose={() => setPreview({ url: null, kind: null })}
                onDelete={() => requestDeleteDoc(preview.kind)}
            />

            <ConfirmModal
                open={confirmDelete.open}
                onCancel={() => setConfirmDelete({ open: false, kind: null })}
                onConfirm={doDeleteDoc}
                T={T}
                icon="delete-outline"
                title="Delete document?"
                message="This will remove the selected document."
                confirmLabel="Delete"
                confirmTone="danger"
            />

            <ConfirmModal
                open={showLogout}
                onCancel={() => setShowLogout(false)}
                onConfirm={async () => {
                    try {
                        setShowLogout(false);
                        await logoutUser();
                        navigation.reset({ index: 0, routes: [{ name: "LoginAuthentication" }] });
                    } catch {
                        navigation.reset({ index: 0, routes: [{ name: "LoginAuthentication" }] });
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

            <AuthExpiredModal
                open={authExpired}
                T={T}
                onOK={async () => {
                    try {
                        await logoutUser();
                    } finally {
                        navigation.reset({ index: 0, routes: [{ name: "LoginAuthentication" }] });
                    }
                }}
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
            <View style={[styles.card, { backgroundColor: T.elevated, borderColor: T.border, paddingVertical: 0 }]}>{children}</View>
        </View>
    );
}

function RowIconText({ T, icon, text, last }) {
    return (
        <View style={[itemStyles.row, { borderBottomWidth: last ? 0 : 1, borderBottomColor: T.border }]}>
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
        <View style={[itemStyles.row, { borderBottomWidth: last ? 0 : 1, borderBottomColor: T.border }]}>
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
            style={[itemStyles.row, { borderBottomWidth: last ? 0 : 1, borderBottomColor: T.border, backgroundColor: T.elevated }]}
        >
            <View style={[itemStyles.leftIcon, { backgroundColor: T.surface }]}>
                <MaterialCommunityIcons name={icon} size={moderateScale(18)} color={T.onBackground} />
            </View>
            <View style={{ flex: 1 }}>
                <Text style={[itemStyles.label, { color: T.onBackground }]}>{label}</Text>
                {!!sub && <Text style={[itemStyles.sub, { color: T.muted }]}>{sub}</Text>}
            </View>
            {right ? right : <MaterialCommunityIcons name="chevron-right" size={moderateScale(20)} color={T.muted} />}
        </TouchableOpacity>
    );
}

function GhostBtn({ T, icon, label, onPress }) {
    return (
        <TouchableOpacity onPress={onPress} style={[styles.ghostBtn, { borderColor: T.border, backgroundColor: T.surface }]} activeOpacity={0.9}>
            <MaterialCommunityIcons name={icon} size={moderateScale(16)} color={T.onBackground} />
            <Text style={{ marginLeft: scale(6), color: T.onBackground, fontWeight: "800", fontSize: moderateScale(12) }}>{label}</Text>
        </TouchableOpacity>
    );
}

function SmallBtn({ T, icon, label, onPress }) {
    return (
        <TouchableOpacity onPress={onPress} activeOpacity={0.9} style={{ height: verticalScale(30), borderRadius: scale(10), paddingHorizontal: scale(10), backgroundColor: T.accent, alignItems: "center", justifyContent: "center", flexDirection: "row" }}>
            <MaterialCommunityIcons name={icon} size={moderateScale(14)} color={T.onPrimary} />
            <Text style={{ marginLeft: scale(6), color: T.onPrimary, fontWeight: "800", fontSize: moderateScale(11) }}>{label}</Text>
        </TouchableOpacity>
    );
}

function DocRow({ T, name, status, last, rightSlot }) {
    const ok = status === "Verified";
    const tint = ok ? T.success : T.warning;
    const icon = ok ? "check-decagram-outline" : "clock-outline";
    return (
        <View style={[itemStyles.row, { borderBottomWidth: last ? 0 : 1, borderBottomColor: T.border }]}>
            <View style={[itemStyles.leftIcon, { backgroundColor: T.surface }]}>
                <MaterialCommunityIcons name="file-document-outline" size={moderateScale(18)} color={T.onBackground} />
            </View>
            <View style={{ flex: 1 }}>
                <Text style={[itemStyles.label, { color: T.onBackground }]} numberOfLines={1}>
                    {name}
                </Text>
                <View style={{ flexDirection: "row", alignItems: "center", marginTop: verticalScale(2) }}>
                    <MaterialCommunityIcons name={icon} size={moderateScale(14)} color={tint} />
                    <Text style={{ marginLeft: scale(6), color: tint, fontWeight: "800", fontSize: moderateScale(11) }}>{status}</Text>
                </View>
            </View>
            {rightSlot ? rightSlot : null}
        </View>
    );
}


function ThumbRow({ T, items, onTap, onAdd, onDelete }) {
    return (
        <View style={{ paddingHorizontal: scale(12), paddingBottom: verticalScale(12) }}>
            <View style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: scale(12) }}>
                {items.map((it) => {
                    const src = normalizeSrc(it.url);
                    return (
                        <View key={it.kind} style={{ flex: 1, alignItems: "center" }}>
                            {src ? (
                                <TouchableOpacity
                                    onPress={() => onTap(it.kind)}
                                    onLongPress={() => onDelete(it.kind)}
                                    activeOpacity={0.9}
                                    style={{
                                        width: scale(120),
                                        height: scale(80),
                                        borderWidth: 1,
                                        borderColor: T.border,
                                        backgroundColor: T.surface,
                                        borderRadius: scale(10),
                                        overflow: "hidden",
                                    }}
                                >
                                    <FastImage source={src} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
                                </TouchableOpacity>
                            ) : (
                                <TouchableOpacity
                                    onPress={() => onAdd(it.kind)}
                                    activeOpacity={0.9}
                                    style={{
                                        width: scale(120),
                                        height: scale(80),
                                        borderWidth: 1,
                                        borderColor: T.border,
                                        backgroundColor: T.surface,
                                        borderRadius: scale(10),
                                        alignItems: "center",
                                        justifyContent: "center",
                                    }}
                                >
                                    <MaterialCommunityIcons name="image-plus" size={moderateScale(18)} color={T.muted} />
                                </TouchableOpacity>
                            )}

                            <Text style={{ marginTop: verticalScale(6), color: T.onBackground, fontWeight: "800" }}>
                                {it.label}
                            </Text>
                        </View>
                    );
                })}
            </View>
        </View>
    );
}



function PhotoSourceSheet({ open, onClose, onPickCamera, onPickGallery, T }) {
    const slide = React.useRef(new Animated.Value(0)).current;

    React.useEffect(() => {
        Animated.timing(slide, { toValue: open ? 1 : 0, duration: 220, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
    }, [open, slide]);

    if (!open) return null;

    const translateY = slide.interpolate({ inputRange: [0, 1], outputRange: [300, 0] });
    const backdropOpacity = slide.interpolate({ inputRange: [0, 1], outputRange: [0, 0.5] });

    return (
        <Modal transparent animationType="none" visible onRequestClose={onClose}>
            <Animated.View style={{ flex: 1, backgroundColor: "#000", opacity: backdropOpacity }} />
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
                    <View style={{ alignSelf: "center", width: scale(38), height: verticalScale(4), borderRadius: 2, backgroundColor: T.border, marginBottom: verticalScale(8) }} />
                    <Text style={{ color: T.onBackground, fontWeight: "800", fontSize: moderateScale(14), marginBottom: verticalScale(4) }}>Update photo</Text>
                    <Text style={{ color: T.muted, marginBottom: verticalScale(10) }}>Choose a source</Text>

                    <View style={{ gap: verticalScale(8) }}>
                        <PickerRow T={T} icon="camera-outline" title="Camera" subtitle="Take a new photo" onPress={onPickCamera} />
                        <PickerRow T={T} icon="image-multiple-outline" title="Gallery" subtitle="Pick from your library" onPress={onPickGallery} />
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
                        <Text style={{ marginLeft: scale(6), fontWeight: "800", fontSize: moderateScale(12), color: T.onBackground }}>Cancel</Text>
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
            <View style={{ width: scale(36), height: scale(36), borderRadius: scale(10), backgroundColor: T.elevated, alignItems: "center", justifyContent: "center", marginRight: scale(10), borderWidth: 1, borderColor: T.border }}>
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

function ImagePreviewModal({ open, url, onClose, onDelete, T }) {
    if (!open) return null;
    const src = normalizeSrc(url);
    return (
        <Modal visible transparent animationType="fade" onRequestClose={onClose}>
            <Pressable onPress={onClose} style={{ flex: 1, backgroundColor: "#00000088" }} />
            <View style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, alignItems: "center", justifyContent: "center", padding: scale(16) }}>
                <View style={{ width: "100%", backgroundColor: T.elevated, borderRadius: scale(16), borderWidth: 1, borderColor: T.border, padding: scale(12) }}>
                    {src && (
                        <FastImage source={src} style={{ width: "100%", height: verticalScale(260), borderRadius: scale(10) }} resizeMode="contain" />
                    )}
                    <View style={{ flexDirection: "row", marginTop: verticalScale(12), gap: scale(10) }}>
                        <TouchableOpacity onPress={onClose} style={{ flex: 1, height: verticalScale(44), borderRadius: scale(12), borderWidth: 1, borderColor: T.border, backgroundColor: T.surface, alignItems: "center", justifyContent: "center", flexDirection: "row" }}>
                            <MaterialCommunityIcons name="close" size={moderateScale(16)} color={T.onBackground} />
                            <Text style={{ marginLeft: scale(6), fontWeight: "800", fontSize: moderateScale(13), color: T.onBackground }}>Close</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={onDelete} style={{ flex: 1, height: verticalScale(44), borderRadius: scale(12), borderWidth: 1, borderColor: T.error, backgroundColor: T.error, alignItems: "center", justifyContent: "center", flexDirection: "row" }}>
                            <MaterialCommunityIcons name="delete-outline" size={moderateScale(16)} color={T.onPrimary} />
                            <Text style={{ marginLeft: scale(6), fontWeight: "800", fontSize: moderateScale(13), color: T.onPrimary }}>Delete</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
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
            <Animated.View style={{ flex: 1, backgroundColor: "#000", opacity: fadeAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 0.4] }) }} />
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
                    <View style={{ alignSelf: "center", width: scale(48), height: scale(48), borderRadius: scale(12), backgroundColor: T.surface, borderWidth: 1, borderColor: T.border, alignItems: "center", justifyContent: "center", marginBottom: verticalScale(8) }}>
                        <MaterialCommunityIcons name={icon} size={moderateScale(22)} color={tone.bg} />
                    </View>

                    <Text style={{ color: T.onBackground, fontWeight: "800", fontSize: moderateScale(16), textAlign: "center" }}>{title}</Text>
                    {!!message && <Text style={{ color: T.muted, textAlign: "center", marginTop: verticalScale(6), lineHeight: 20 }}>{message}</Text>}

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
                            <Text style={{ marginLeft: scale(6), fontWeight: "800", fontSize: moderateScale(13), color: T.onBackground }}>{cancelLabel}</Text>
                        </TouchableOpacity>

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
                            <Text style={{ marginLeft: scale(6), fontWeight: "800", fontSize: moderateScale(13), color: tone.fg }}>{confirmLabel}</Text>
                        </TouchableOpacity>
                    </View>
                </Animated.View>
            </View>
        </Modal>
    );
}



function AuthExpiredModal({ open, onOK, T }) {
    useEffect(() => {
        if (!open) return;
        const sub = BackHandler.addEventListener("hardwareBackPress", () => true);
        return () => sub.remove();
    }, [open]);

    if (!open) return null;
    return (
        <Modal
            visible
            transparent
            animationType="fade"
            onRequestClose={() => { }}
        >
            <View style={{ flex: 1, backgroundColor: "#00000066", alignItems: "center", justifyContent: "center", padding: scale(16) }}>
                <View style={{ width: "100%", backgroundColor: T.elevated, borderRadius: scale(16), borderWidth: 1, borderColor: T.border, padding: scale(14) }}>
                    <View style={{ alignSelf: "center", width: scale(48), height: scale(48), borderRadius: scale(12), backgroundColor: T.surface, borderWidth: 1, borderColor: T.border, alignItems: "center", justifyContent: "center", marginBottom: verticalScale(8) }}>
                        <MaterialCommunityIcons name="alert-circle-outline" size={moderateScale(22)} color={T.error} />
                    </View>
                    <Text style={{ color: T.onBackground, fontWeight: "800", fontSize: moderateScale(16), textAlign: "center" }}>
                        Session expired
                    </Text>
                    <Text style={{ color: T.muted, textAlign: "center", marginTop: verticalScale(6), lineHeight: 20 }}>
                        Your login session has expired. Please sign in again to continue.
                    </Text>

                    <View style={{ flexDirection: "row", marginTop: verticalScale(14) }}>
                        <TouchableOpacity
                            onPress={onOK}
                            activeOpacity={0.9}
                            style={{
                                flex: 1,
                                height: verticalScale(44),
                                borderRadius: scale(12),
                                borderWidth: 1,
                                borderColor: T.primary,
                                backgroundColor: T.primary,
                                alignItems: "center",
                                justifyContent: "center",
                                flexDirection: "row",
                            }}
                        >
                            <MaterialCommunityIcons name="login" size={moderateScale(16)} color={T.onPrimary} />
                            <Text style={{ marginLeft: scale(6), fontWeight: "800", fontSize: moderateScale(13), color: T.onPrimary }}>
                                OK
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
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
        marginTop: 15,
    },
    docBtn: {
        height: verticalScale(26),
        borderRadius: scale(10),
        paddingHorizontal: scale(8),
        flexDirection: "row",
        alignItems: "center",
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
