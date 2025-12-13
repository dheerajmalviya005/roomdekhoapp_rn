import React, {
    useMemo,
    useState,
    useRef,
    useEffect,
    useCallback,
} from "react";
import {
    SafeAreaView,
    View,
    Text,
    TextInput,
    TouchableOpacity,
    FlatList,
    Image,
    StyleSheet,
    StatusBar,
    ScrollView,
    Modal,
    Animated,
    Easing,
} from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import LinearGradient from "react-native-linear-gradient";
import { useTheme } from "../../../Constant/theme";
import ConfirmModal from "../ModelCoponent/DeleteModel";
import BellBadge from "../../../AllMainScreenComponents/Notifications/BellBadge";
import { fetchRooms, deleteRoom } from "../../../services/userService";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Video from "react-native-video";
const TAB_BAR_SPACE = verticalScale(90);

const INR = (n) =>
    typeof n === "number" ? "₹" + n.toLocaleString("en-IN") : "₹0";

const daysFromToday = (iso) => {
    if (!iso) return null;
    const d = new Date(iso);
    if (isNaN(d)) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    d.setHours(0, 0, 0, 0);
    const delta = Math.round((d - today) / (1000 * 60 * 60 * 24));
    return delta;
};

const isUpcoming = (iso) => {
    const diff = daysFromToday(iso);
    return diff !== null && diff > 0;
};

const isAvailableNow = (iso) => {
    const diff = daysFromToday(iso);
    return diff !== null && diff <= 0;
};

const toTitle = (s) =>
    (s || "")
        .replace(/_/g, " ")
        .toLowerCase()
        .replace(/(^|\s)\S/g, (t) => t.toUpperCase());

const CHIPS = [
    { id: "all", label: "All", icon: "format-list-bulleted" },
    { id: "upcoming", label: "Upcoming", icon: "calendar-clock" },
    { id: "unpublished", label: "Unpublished", icon: "eye-off-outline" },
    { id: "family", label: "Family-only", icon: "account-group" },
    { id: "furnished", label: "Furnished", icon: "sofa" },
];


const isVideoMedia = (item) => {
    if (!item) return false;

    let uri = "";
    let type = "";

    if (typeof item === "string") {
        uri = item;
    } else {
        uri =
            item.uri ||
            item.url ||
            item.video_url ||
            item.image_url ||
            item.file ||
            "";
        type = item.type || item.mime_type || "";
    }

    const lowerUri = (uri || "").toLowerCase();

    if (type && type.toLowerCase().startsWith("video")) return true;

    if (
        lowerUri.endsWith(".mp4") ||
        lowerUri.endsWith(".mov") ||
        lowerUri.endsWith(".mkv") ||
        lowerUri.endsWith(".avi")
    ) {
        return true;
    }
    return false;
};

export default function RenterHome({ navigation }) {
    const { theme: T, themeName } = useTheme();
    const [query, setQuery] = useState("");
    const [chip, setChip] = useState("all");
    const [sortKey, setSortKey] = useState("recent");
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [confirm, setConfirm] = useState({ open: false, id: null, title: "" });
    const [deleting, setDeleting] = useState(false);
    const [errorModal, setErrorModal] = useState({
        visible: false,
        message: "",
    });

    const scrollRef = useRef(null);
    const chipLayouts = useRef({});
    const isMountedRef = useRef(true);
    const fabScale = useRef(new Animated.Value(1)).current;

    const loadRooms = useCallback(async () => {
        try {
            setLoading(true);
            console.log("📡 RenterHome → loading rooms from API...");
            const res = await fetchRooms({ sort: "distance", offset: 0, limit: 20 });
            if (!isMountedRef.current) return;

            console.log("📦 RenterHome → setting data:", res.items);
            setData(res.items || []);
            setErrorModal({ visible: false, message: "" });
        } catch (err) {
            console.error("❌ RenterHome → failed to load rooms:", err);
            if (!isMountedRef.current) return;

            const msg =
                err?.response?.data?.detail ||
                err?.message ||
                "Unable to load rooms. Please try again.";
            setErrorModal({
                visible: true,
                message: msg,
            });
        } finally {
            if (!isMountedRef.current) return;
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        isMountedRef.current = true;
        loadRooms();
        return () => {
            isMountedRef.current = false;
        };
    }, [loadRooms]);
    useEffect(() => {
        const loopAnim = Animated.loop(
            Animated.sequence([
                Animated.timing(fabScale, {
                    toValue: 1.08,
                    duration: 900,
                    useNativeDriver: true,
                }),
                Animated.timing(fabScale, {
                    toValue: 1,
                    duration: 900,
                    useNativeDriver: true,
                }),
            ])
        );

        loopAnim.start();

        return () => {
            loopAnim.stop();
        };
    }, [fabScale]);
    const filtered = useMemo(() => {
        let list = [...data];

        if (query.trim()) {
            const q = query.trim().toLowerCase();
            list = list.filter((x) => {
                const bag = [
                    x.title,
                    x.description,
                    x.location_address,
                    x.area,
                    (x.amenities || []).join(" "),
                    (x.rules || []).join(" "),
                    (x.tenant_preferences || []).join(" "),
                    x.furnished_type,
                ]
                    .filter(Boolean)
                    .join(" ")
                    .toLowerCase();
                return bag.includes(q);
            });
        }

        if (chip === "upcoming")
            list = list.filter((x) => isUpcoming(x.availability_from));
        if (chip === "unpublished") list = list.filter((x) => !x.published);
        if (chip === "family")
            list = list.filter((x) =>
                (x.tenant_preferences || []).includes("FAMILY")
            );
        if (chip === "furnished")
            list = list.filter((x) =>
                (x.furnished_type || "").includes("FURNISHED")
            );

        if (sortKey === "rentAsc") list.sort((a, b) => a.rent - b.rent);
        if (sortKey === "rentDesc") list.sort((a, b) => b.rent - a.rent);
        if (sortKey === "areaAsc")
            list.sort((a, b) => (a.area || "").localeCompare(b.area || ""));
        if (sortKey === "areaDesc")
            list.sort((a, b) => (b.area || "").localeCompare(a.area || ""));

        return list;
    }, [data, query, chip, sortKey]);

    const togglePublish = (id) => {
        setData((prev) =>
            prev.map((x) => (x.id === id ? { ...x, published: !x.published } : x))
        );
    };


    const deleteListing = (id, title) => {
        setConfirm({ open: true, id, title });
    };

    const onConfirmDelete = async () => {
        try {
            if (!confirm.id) return;

            setDeleting(true);

            console.log("🗑️ Deleting room →", confirm.id);

            await deleteRoom(confirm.id);

            setData((prev) => prev.filter((x) => x.id !== confirm.id));

            setConfirm({ open: false, id: null, title: "" });
        } catch (err) {
            console.error("❌ Failed to delete room:", err);
            const msg =
                err?.data?.detail ||
                err?.response?.data?.detail ||
                err?.message ||
                "Unable to delete room. Please try again.";

            setErrorModal({
                visible: true,
                message: msg,
            });
        } finally {
            setDeleting(false);
        }
    };

    const onCancelDelete = () => setConfirm({ open: false, id: null, title: "" });

    const renderChip = ({ id, label, icon }) => {
        const active = chip === id;

        const handlePress = () => {
            setChip(id);
            const layout = chipLayouts.current[id];
            if (layout && scrollRef.current) {
                scrollRef.current.scrollTo({
                    x: Math.max(layout.x - 40, 0),
                    y: 0,
                    animated: true,
                });
            }
        };

        return (
            <View
                key={id}
                onLayout={(e) => {
                    const { x, width } = e.nativeEvent.layout;
                    chipLayouts.current[id] = { x, width };
                }}
                style={s.chipOuter}
            >
                <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={handlePress}
                    style={[
                        s.chip,
                        active
                            ? {
                                backgroundColor: T.primary,
                                borderColor: T.primary,
                                transform: [{ scale: 1.02 }],
                                shadowColor: T.shadow,
                                shadowOpacity: 0.14,
                                shadowRadius: 6,
                                shadowOffset: { width: 0, height: 3 },
                                elevation: 2,
                            }
                            : {
                                backgroundColor: T.chipBg,
                                borderColor: T.border,
                            },
                    ]}
                >
                    {icon ? (
                        <MaterialCommunityIcons
                            name={icon}
                            size={moderateScale(14)}
                            color={active ? T.onPrimary : T.chipText}
                            style={s.chipIcon}
                        />
                    ) : null}

                    <Text
                        style={[
                            s.chipTxt,
                            { color: active ? T.onPrimary : T.chipText },
                        ]}
                    >
                        {label}
                    </Text>
                </TouchableOpacity>

                {active ? (
                    <View style={[s.activeUnderline, { backgroundColor: T.primary }]} />
                ) : null}
            </View>
        );
    };


    const renderItem = ({ item }) => {
        const diff = daysFromToday(item.availability_from);
        const upcoming = isUpcoming(item.availability_from);
        const availableNow = isAvailableNow(item.availability_from);
        const media = [
            ...(item.images || []),
            ...(((item.raw && item.raw.videos) || item.videos) || []),
        ];
        return (
            <View style={s.cardShadow}>
                <View
                    style={[s.card, { backgroundColor: T.elevated, borderColor: T.border }]}
                >
                    <View style={s.carouselContainer}>
                        <ImageCarousel images={media} T={T} />
                        <LinearGradient
                            colors={[T.primary, T.primaryVariant || T.secondary]}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={s.priceBadge}
                        >
                            <Text style={s.priceBadgeText}>{INR(item.rent)}</Text>
                            <Text style={s.priceBadgeSub}>/month</Text>
                        </LinearGradient>
                        {(availableNow || upcoming) && (
                            <View style={[
                                s.statusPill,
                                { backgroundColor: availableNow ? T.success : T.info }
                            ]}>
                                <View style={s.statusDot} />
                                <Text style={[s.statusText, { color: availableNow ? T.onSuccess : T.onPrimary }]}>
                                    {availableNow ? "Available" : `In ${diff}d`}
                                </Text>
                            </View>
                        )}
                    </View>

                    <View style={s.cardBody}>
                        <Text
                            style={[s.title, { color: T.onBackground }]}
                            numberOfLines={1}
                        >
                            {item.title || "Untitled"}
                        </Text>
                        <View style={s.locationRow}>
                            <MaterialCommunityIcons
                                name="map-marker"
                                size={moderateScale(14)}
                                color={T.primary}
                            />
                            <Text style={[s.sub, { color: T.muted }]} numberOfLines={1}>
                                {(item.area ? item.area + " • " : "") +
                                    (item.location_address || "—")}
                            </Text>
                        </View>

                        {/* Deposit Info */}
                        <View style={[s.depositRow, { backgroundColor: T.chipBg }]}>
                            <MaterialCommunityIcons
                                name="shield-check"
                                size={moderateScale(14)}
                                color={T.accent}
                            />
                            <Text style={[s.depositText, { color: T.onBackground }]}>
                                Security Deposit: {INR(item.deposit)}
                            </Text>
                        </View>

                        {/* Specs Grid */}
                        <View style={s.specsGrid}>
                            <SpecCard icon="bed" value={item.bedrooms || 0} label="Beds" T={T} />
                            <SpecCard icon="ruler-square" value={item.sqft_area || 0} label="Sq.ft" T={T} />
                            <SpecCard icon="sofa" value="" label={toTitle(item.furnished_type || "—")} T={T} />
                            <SpecCard icon="stairs" value={item.floor ?? "—"} label="Floor" T={T} />
                        </View>

                        {/* Tags Row */}
                        <View style={s.tagsRow}>
                            {(item.tenant_preferences || []).slice(0, 2).map((pref, i) => (
                                <View key={i} style={[s.miniTag, { backgroundColor: T.chipBg, borderColor: T.border }]}>
                                    <Text style={[s.miniTagText, { color: T.chipText }]}>{toTitle(pref)}</Text>
                                </View>
                            ))}
                            {(item.amenities || []).length > 0 && (
                                <View style={[s.miniTag, { backgroundColor: T.accent + '20', borderColor: T.accent + '40' }]}>
                                    <MaterialCommunityIcons name="star" size={moderateScale(10)} color={T.accent} />
                                    <Text style={[s.miniTagText, { color: T.accent, marginLeft: scale(4) }]}>
                                        {(item.amenities || []).length} Amenities
                                    </Text>
                                </View>
                            )}
                        </View>

                        {/* Action Buttons */}
                        <View style={s.actions}>
                            <TouchableOpacity
                                style={[s.btnGhost, { borderColor: T.border, backgroundColor: T.surface }]}
                                activeOpacity={0.7}
                                onPress={() =>
                                    navigation?.navigate?.("EditRoomScreen", {
                                        room: {
                                            ...item,
                                            videos:
                                                (item.raw && item.raw.videos) ||
                                                item.videos ||
                                                [],
                                        },
                                    })
                                }
                            >
                                <MaterialCommunityIcons
                                    name="pencil-outline"
                                    size={moderateScale(16)}
                                    color={T.onBackground}
                                />
                                <Text style={[s.btnGhostTxt, { color: T.onBackground }]}>
                                    Edit
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[s.btnPrimary]}
                                activeOpacity={0.85}
                                onPress={() => togglePublish(item.id)}
                            >
                                <LinearGradient
                                    colors={item.published
                                        ? [T.warning, T.secondaryVariant || '#D95845']
                                        : [T.primary, T.primaryVariant || T.secondary]}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 0 }}
                                    style={s.btnGradient}
                                >
                                    <MaterialCommunityIcons
                                        name={item.published ? "eye-off-outline" : "check-circle-outline"}
                                        size={moderateScale(16)}
                                        color={item.published ? T.onWarning : T.onPrimary}
                                    />
                                    <Text
                                        style={[
                                            s.btnPrimaryTxt,
                                            { color: item.published ? T.onWarning : T.onPrimary },
                                        ]}
                                    >
                                        {item.published ? "Unpublish" : "Publish"}
                                    </Text>
                                </LinearGradient>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[s.btnDanger, { backgroundColor: T.error + '15', borderColor: T.error + '30' }]}
                                activeOpacity={0.7}
                                onPress={() => deleteListing(item.id, item.title)}
                            >
                                <MaterialCommunityIcons
                                    name="trash-can-outline"
                                    size={moderateScale(16)}
                                    color={T.error}
                                />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </View>
        );
    };


    if (loading) {
        return (
            <SafeAreaView
                style={{
                    flex: 1,
                    backgroundColor: T.background,
                    justifyContent: "center",
                    alignItems: "center",
                }}
            >
                <MaterialCommunityIcons
                    name="home-search-outline"
                    size={moderateScale(32)}
                    color={T.muted}
                />
                <Text
                    style={{
                        color: T.onBackground,
                        marginTop: verticalScale(8),
                        fontWeight: "600",
                    }}
                >
                    Loading rooms...
                </Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: T.background }}>
            <StatusBar
                barStyle={themeName === "dark" ? "light-content" : "dark-content"}
                backgroundColor={T.background}
            />
            {/* Enhanced Header */}
            <View style={s.header}>
                <View style={s.headerContent}>
                    <Text style={[s.welcomeText, { color: T.muted }]}>Welcome back 👋</Text>
                    <View style={s.locationBar}>
                        <View style={[s.locationIcon, { backgroundColor: T.primary + '15' }]}>
                            <MaterialCommunityIcons
                                name="map-marker"
                                size={moderateScale(16)}
                                color={T.primary}
                            />
                        </View>
                        <View style={s.locationTextWrap}>
                            <Text
                                style={[s.locationTxt, { color: T.onBackground }]}
                                numberOfLines={1}
                                ellipsizeMode="tail"
                            >
                                Your Properties
                            </Text>
                            <Text style={[s.locationSubTxt, { color: T.muted }]}>
                                Manage your listings
                            </Text>
                        </View>
                    </View>
                </View>

                <View style={s.headerIcons}>
                    <BellBadge
                        count={3}
                        iconColor={T.onPrimary}
                        badgeBg={T.error}
                        badgeTextColor={T.onError}
                        containerStyle={[s.hIcon, { backgroundColor: T.accent }]}
                        onPress={() => navigation.navigate("NotificationScreen")}
                        accessibilityLabel="Open notifications"
                    />
                </View>
            </View>

            <View
                style={[
                    s.chipStrip,
                    { borderColor: T.border },
                ]}
            >
                <ScrollView
                    ref={scrollRef}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={s.chipScrollContent}
                >
                    {CHIPS.map((c) => renderChip(c))}
                </ScrollView>
            </View>


            {filtered.length === 0 ? (
                <View style={[emptyStyles.wrap, { backgroundColor: T.background }]}>
                    <MaterialCommunityIcons
                        name="home-city-outline"
                        size={moderateScale(46)}
                        color={T.muted}
                    />
                    <Text
                        style={[emptyStyles.title, { color: T.onBackground }]}
                    >
                        No rooms found right now
                    </Text>
                    <Text
                        style={[emptyStyles.subtitle, { color: T.muted }]}
                    >
                        Try clearing filters or refresh to see latest rooms near you.
                    </Text>

                    <TouchableOpacity
                        style={[
                            emptyStyles.btn,
                            { backgroundColor: T.primary },
                        ]}
                        onPress={() => {
                            setChip("all");
                            setQuery("");
                            loadRooms();
                        }}
                    >
                        <MaterialCommunityIcons
                            name="home-refresh-outline"
                            size={moderateScale(18)}
                            color={T.onPrimary}
                        />
                        <Text
                            style={[
                                emptyStyles.btnTxt,
                                { color: T.onPrimary },
                            ]}
                        >
                            Refresh rooms
                        </Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <FlatList
                    data={filtered}
                    keyExtractor={(item) => item.id}
                    renderItem={renderItem}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{
                        paddingHorizontal: scale(16),
                        paddingBottom: verticalScale(20),
                        paddingTop: verticalScale(10),
                        paddingBottom: TAB_BAR_SPACE,
                    }}
                    ItemSeparatorComponent={() => (
                        <View style={{ height: verticalScale(10) }} />
                    )}
                />
            )}
            <Animated.View
                style={[
                    s.fab,
                    {
                        shadowColor: T.primary,
                        transform: [{ scale: fabScale }],
                    },
                ]}
            >
                <TouchableOpacity
                    activeOpacity={0.9}
                    style={s.fabInner}
                    onPress={() => navigation?.navigate?.("CreateRoomScreen")}
                >
                    <LinearGradient
                        colors={[T.primary, T.primaryVariant || T.secondary]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={s.fabGradient}
                    >
                        <MaterialCommunityIcons
                            name="plus"
                            size={moderateScale(28)}
                            color={T.onPrimary}
                        />
                    </LinearGradient>
                </TouchableOpacity>
            </Animated.View>


            <ConfirmModal
                visible={confirm.open}
                title="Delete listing?"
                subtitle={`"${confirm.title}" will be permanently removed.`}
                confirmText={deleting ? "Deleting..." : "Delete"}
                cancelText="Cancel"
                danger
                onCancel={deleting ? undefined : onCancelDelete}
                onConfirm={deleting ? undefined : onConfirmDelete}
            />



            <Modal
                transparent
                animationType="fade"
                visible={errorModal.visible}
                onRequestClose={() =>
                    setErrorModal((prev) => ({ ...prev, visible: false }))
                }
            >
                <View style={modalStyles.backdrop}>
                    <View
                        style={[
                            modalStyles.card,
                            { backgroundColor: T.elevated, borderColor: T.border },
                        ]}
                    >
                        <MaterialCommunityIcons
                            name="home-alert-outline"
                            size={moderateScale(40)}
                            color={T.error}
                        />
                        <Text
                            style={[modalStyles.title, { color: T.onBackground }]}
                        >
                            Cannot load rooms
                        </Text>
                        <Text
                            style={[modalStyles.message, { color: T.muted }]}
                        >
                            {errorModal.message ||
                                "Something went wrong while fetching rooms. Please check your connection and try again."}
                        </Text>

                        <View style={modalStyles.actions}>
                            <TouchableOpacity
                                style={[
                                    modalStyles.btnGhost,
                                    { borderColor: T.border },
                                ]}
                                onPress={() =>
                                    setErrorModal({ visible: false, message: "" })
                                }
                            >
                                <Text
                                    style={[
                                        modalStyles.btnGhostTxt,
                                        { color: T.onBackground },
                                    ]}
                                >
                                    Close
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[
                                    modalStyles.btnPrimary,
                                    { backgroundColor: T.primary },
                                ]}
                                onPress={() => {
                                    setErrorModal({ visible: false, message: "" });
                                    loadRooms();
                                }}
                            >
                                <MaterialCommunityIcons
                                    name="refresh"
                                    size={moderateScale(16)}
                                    color={T.onPrimary}
                                />
                                <Text
                                    style={[
                                        modalStyles.btnPrimaryTxt,
                                        { color: T.onPrimary },
                                    ]}
                                >
                                    Retry
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

function Spec({ icon, label, T }) {
    return (
        <View style={specStyles.wrap}>
            <MaterialCommunityIcons
                name={icon}
                size={moderateScale(14)}
                color={T.muted}
            />
            <Text
                style={[specStyles.txt, { color: T.onBackground }]}
                numberOfLines={1}
            >
                {label}
            </Text>
        </View>
    );
}
function Tag({ color, textColor, label }) {
    return (
        <View style={[tagStyles.wrap, { backgroundColor: color }]}>
            <Text
                style={[tagStyles.txt, { color: textColor }]}
                numberOfLines={1}
            >
                {label}
            </Text>
        </View>
    );
}

function SpecCard({ icon, value, label, T }) {
    return (
        <View
            style={[
                specCardStyles.wrap,
                { backgroundColor: T.surface, borderColor: T.border },
            ]}
        >
            <View
                style={[
                    specCardStyles.iconWrap,
                    { backgroundColor: T.primary + "15" },
                ]}
            >
                <MaterialCommunityIcons
                    name={icon}
                    size={moderateScale(16)}
                    color={T.primary}
                />
            </View>

            <View style={specCardStyles.textRow}>
                {value !== "" && (
                    <Text style={[specCardStyles.value, { color: T.onBackground }]}>
                        {value}
                    </Text>
                )}

                <Text
                    style={[specCardStyles.label, { color: T.muted }]}
                    numberOfLines={1}
                >
                    {value !== "" ? `  ${label}` : label}
                </Text>
            </View>
        </View>

    );
}
function ImageCarousel({ images = [], T }) {
    const [idx, setIdx] = useState(0);
    const [w, setW] = useState(0);
    const scrollRef = useRef(null);

    const baseOrigin = useMemo(() => {
        if (!Array.isArray(images)) return "";
        for (const item of images) {
            let cand = null;
            if (item && typeof item === "object") {
                cand = item.url || item.uri;
            } else if (typeof item === "string") {
                cand = item;
            }
            if (typeof cand === "string" && cand.startsWith("http")) {
                const match = /^https?:\/\/[^/]+/i.exec(cand);
                if (match) return match[0];
            }
        }
        return "";
    }, [images]);

    const mediaItems = useMemo(() => {
        if (!Array.isArray(images)) return [];
        return images
            .map((item) => {
                let uri = "";

                if (typeof item === "string") {
                    uri = item;
                } else if (item && typeof item === "object") {
                    uri =
                        item.uri ||
                        item.url ||
                        item.video_url ||
                        item.image_url ||
                        item.file ||
                        "";
                }

                if (!uri) return null;

                if (uri.startsWith("/") && baseOrigin) {
                    uri = `${baseOrigin}${uri}`;
                }

                const isVideo = isVideoMedia(item) || /\.mp4$/i.test(uri);

                return {
                    uri,
                    kind: isVideo ? "video" : "image",
                };
            })
            .filter((m) => m && typeof m.uri === "string" && m.uri.length > 0);
    }, [images, baseOrigin]);

    const hasMedia = mediaItems.length > 0;

    const onLayout = (e) => {
        const width = e.nativeEvent.layout.width || 0;
        if (width && width !== w) setW(width);
    };

    const onScroll = (e) => {
        if (!w) return;
        const x = e.nativeEvent.contentOffset.x || 0;
        const next = Math.round(x / w);
        if (next !== idx) setIdx(next);
    };

    if (!hasMedia) {
        return (
            <View
                style={[
                    s.thumbWrap,
                    {
                        backgroundColor: T.surface,
                        alignItems: "center",
                        justifyContent: "center",
                    },
                ]}
            >
                <MaterialCommunityIcons
                    name="image-off-outline"
                    size={moderateScale(22)}
                    color={T.muted}
                />
            </View>
        );
    }
    return (
        <View style={s.thumbWrap} onLayout={onLayout}>
            <ScrollView
                ref={scrollRef}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                scrollEventThrottle={16}
                onScroll={onScroll}
            >
                {mediaItems.map((m, i) => {
                    if (m.kind === "video") {
                        return (
                            <View key={i} style={[s.thumb, { width: w }]}>
                                <Video
                                    source={{ uri: m.uri }}
                                    style={StyleSheet.absoluteFill}
                                    resizeMode="cover"
                                    paused={idx !== i}
                                    controls
                                />
                                <View
                                    style={{
                                        position: "absolute",
                                        right: scale(8),
                                        bottom: scale(8),
                                        backgroundColor: "rgba(0,0,0,0.5)",
                                        borderRadius: scale(14),
                                        paddingHorizontal: scale(8),
                                        paddingVertical: verticalScale(4),
                                        flexDirection: "row",
                                        alignItems: "center",
                                    }}
                                >
                                    <MaterialCommunityIcons
                                        name="play-circle-outline"
                                        size={moderateScale(16)}
                                        color="#fff"
                                    />
                                    <Text
                                        style={{
                                            color: "#fff",
                                            marginLeft: scale(4),
                                            fontSize: moderateScale(10),
                                            fontWeight: "700",
                                        }}
                                    >
                                        Video
                                    </Text>
                                </View>
                            </View>
                        );
                    }

                    return (
                        <Image
                            key={i}
                            source={{ uri: m.uri }}
                            style={[s.thumb, { width: w }]}
                            resizeMode="cover"
                        />
                    );
                })}
            </ScrollView>

            <View style={s.mediaBadge}>
                <MaterialCommunityIcons
                    name="image-multiple-outline"
                    size={moderateScale(14)}
                    color="#fff"
                />
                <Text style={s.mediaBadgeTxt}>
                    {`${Math.min(idx + 1, mediaItems.length)}/${mediaItems.length}`}
                </Text>
            </View>

            <View style={[dotStyles.wrap, { backgroundColor: T.dotBackdrop }]}>
                {mediaItems.map((_, i) => (
                    <View
                        key={i}
                        style={[
                            dotStyles.dot,
                            {
                                backgroundColor: i === idx ? T.primary : T.chipBg,
                                borderColor: i === idx ? T.primary : T.border,
                            },
                        ]}
                    />
                ))}
            </View>
        </View>
    );

}




const s = StyleSheet.create({
    header: {
        paddingHorizontal: scale(16),
        paddingTop: verticalScale(12),
        paddingBottom: verticalScale(12),
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginTop: 30,
    },

    headerContent: {
        flex: 1,
    },

    welcomeText: {
        fontSize: moderateScale(12),
        fontWeight: "600",
        marginBottom: verticalScale(4),
    },

    locationBar: {
        flexDirection: "row",
        alignItems: "center",
    },

    locationIcon: {
        width: scale(36),
        height: scale(36),
        borderRadius: scale(12),
        alignItems: "center",
        justifyContent: "center",
    },

    locationTextWrap: {
        marginLeft: scale(10),
        flex: 1,
    },

    locationTxt: {
        fontSize: moderateScale(16),
        fontWeight: "800",
        letterSpacing: -0.3,
    },

    locationSubTxt: {
        fontSize: moderateScale(11),
        fontWeight: "500",
        marginTop: verticalScale(2),
    },

    headerIcons: {
        flexDirection: "row",
        alignItems: "center",
    },

    hIcon: { width: scale(26), height: scale(26), borderRadius: scale(18), alignItems: "center", justifyContent: "center", marginLeft: scale(8), },

    thumbWrap: {
        width: "100%",
        height: verticalScale(180),
        overflow: "hidden",
    },

    thumb: {
        width: "100%",
        height: "100%",
        borderTopLeftRadius: scale(14),
        borderTopRightRadius: scale(14),
    },

    fab: {
        position: "absolute",
        right: scale(20),
        width: scale(60),
        height: scale(60),
        borderRadius: scale(20),
        alignItems: "center",
        justifyContent: "center",
        elevation: 10,
        shadowOpacity: 0.35,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
        bottom: TAB_BAR_SPACE,
    },

    fabInner: {
        width: "100%",
        height: "100%",
        borderRadius: scale(20),
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
    },

    fabGradient: {
        width: "100%",
        height: "100%",
        borderRadius: scale(20),
        alignItems: "center",
        justifyContent: "center",
    },

    mediaBadge: {
        position: "absolute",
        top: verticalScale(8),
        right: scale(8),
        paddingHorizontal: scale(8),
        paddingVertical: verticalScale(4),
        borderRadius: scale(14),
        backgroundColor: "rgba(0,0,0,0.55)",
        flexDirection: "row",
        alignItems: "center",
    },
    mediaBadgeTxt: {
        color: "#fff",
        marginLeft: scale(4),
        fontSize: moderateScale(10),
        fontWeight: "700",
    },
    iconBtn: {
        width: scale(36),
        height: scale(36),
        borderRadius: scale(10),
        alignItems: "center",
        justifyContent: "center",
    },
    headerTitle: {
        fontSize: moderateScale(16),
        fontWeight: "800",
    },

    searchRow: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: scale(16),
        marginTop: verticalScale(6),
    },
    searchBox: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        borderRadius: scale(12),
        paddingHorizontal: scale(10),
        height: verticalScale(44),
    },
    searchInput: {
        flex: 1,
        marginLeft: scale(8),
        fontSize: moderateScale(13),
        paddingVertical: 0,
    },
    sortBtn: {
        marginLeft: scale(10),
        height: verticalScale(44),
        borderRadius: scale(12),
        paddingHorizontal: scale(10),
        flexDirection: "row",
        alignItems: "center",
    },
    sortTxt: {
        marginLeft: scale(6),
        fontSize: moderateScale(15),
        fontWeight: "700",
    },

    kpiRow: {
        paddingHorizontal: scale(16),
        marginTop: verticalScale(8),
        flexDirection: "row",
        justifyContent: "space-between",
    },
    kpi: {
        flex: 1,
        marginRight: scale(8),
        borderRadius: scale(12),
        borderWidth: 1,
        padding: scale(10),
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

    chip: {
        borderWidth: 1,
        paddingHorizontal: scale(12),
        paddingVertical: verticalScale(8),
        borderRadius: scale(20),
    },
    chipTxt: { fontSize: moderateScale(12), fontWeight: "800" },

    chipStrip: {
        marginTop: verticalScale(8),
        paddingHorizontal: scale(12),
        paddingVertical: verticalScale(6),

        marginHorizontal: scale(12),
    },

    chipScrollContent: {
        flexDirection: "row",
        alignItems: "center",
        paddingRight: scale(16),
    },

    chipOuter: {
        marginRight: scale(8),
    },

    chip: {
        borderWidth: 1,
        paddingHorizontal: scale(12),
        paddingVertical: verticalScale(8),
        borderRadius: scale(20),
        flexDirection: "row",
        alignItems: "center",
    },

    chipIcon: {
        marginRight: scale(6),
    },

    chipTxt: {
        fontSize: moderateScale(12),
        fontWeight: "800",
    },

    activeUnderline: {
        height: 2,
        borderRadius: 2,
        marginTop: verticalScale(4),
    },
    cardShadow: {
        borderRadius: scale(14),
        shadowColor: "#000",
        shadowOpacity: 0.12,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
        elevation: 5,
        marginBottom: verticalScale(2),
    },
    card: {
        borderRadius: scale(14),
        borderWidth: 1,
        overflow: "hidden",
        flexDirection: "column",
    },

    carouselContainer: {
        position: "relative",
        width: "100%",
        height: verticalScale(130),
    },

    priceBadge: {
        position: "absolute",
        bottom: verticalScale(14),
        left: scale(10),
        paddingHorizontal: scale(10),
        paddingVertical: verticalScale(5),
        borderRadius: scale(10),
        flexDirection: "row",
        alignItems: "baseline",
        shadowColor: "#000",
        shadowOpacity: 0.25,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 3 },
        elevation: 4,
    },
    priceBadgeText: {
        color: "#fff",
        fontSize: moderateScale(14),
        fontWeight: "900",
    },
    priceBadgeSub: {
        color: "rgba(255,255,255,0.85)",
        fontSize: moderateScale(9),
        fontWeight: "600",
        marginLeft: scale(2),
    },

    // Status pill
    statusPill: {
        position: "absolute",
        top: verticalScale(8),
        left: scale(10),
        paddingHorizontal: scale(8),
        paddingVertical: verticalScale(4),
        borderRadius: scale(12),
        flexDirection: "row",
        alignItems: "center",
        shadowColor: "#000",
        shadowOpacity: 0.2,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 2 },
        elevation: 3,
    },
    statusDot: {
        width: scale(5),
        height: scale(5),
        borderRadius: scale(2.5),
        backgroundColor: "#fff",
        marginRight: scale(4),
    },
    statusText: {
        fontSize: moderateScale(9),
        fontWeight: "700",
    },

    thumbWrap: {
        width: "100%",
        height: "100%",
        overflow: "hidden",
    },

    thumb: {
        width: "100%",
        height: "100%",
        borderTopLeftRadius: scale(14),
        borderTopRightRadius: scale(14),
    },

    cardBody: {
        flex: 1,
        paddingHorizontal: scale(10),
        paddingVertical: verticalScale(8),
    },
    title: {
        fontWeight: "800",
        fontSize: moderateScale(14),
        letterSpacing: -0.3,
    },

    locationRow: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: verticalScale(2),
    },
    sub: {
        fontSize: moderateScale(10),
        marginLeft: scale(3),
        flex: 1,
    },

    // Deposit row
    depositRow: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: verticalScale(6),
        paddingHorizontal: scale(8),
        paddingVertical: verticalScale(5),
        borderRadius: scale(8),
    },
    depositText: {
        fontSize: moderateScale(10),
        fontWeight: "700",
        marginLeft: scale(6),
    },

    // Specs grid
    specsGrid: {
        marginTop: verticalScale(8),
        flexDirection: "row",
        justifyContent: "space-between",
    },

    // Tags row
    tagsRow: {
        marginTop: verticalScale(8),
        flexDirection: "row",
        flexWrap: "wrap",
        gap: scale(4),
    },
    miniTag: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: scale(6),
        paddingVertical: verticalScale(3),
        borderRadius: scale(10),
        borderWidth: 1,
    },
    miniTagText: {
        fontSize: moderateScale(8),
        fontWeight: "700",
    },

    row: {
        marginTop: verticalScale(6),
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    price: { fontSize: moderateScale(14), fontWeight: "800" },
    mini: { fontSize: moderateScale(14) },

    specs: {
        marginTop: verticalScale(8),
        flexDirection: "row",
        flexWrap: "wrap",
    },

    availabilityRow: {
        marginTop: verticalScale(8),
        flexDirection: "row",
        alignItems: "center",
    },
    dateTxt: { marginLeft: scale(8), fontSize: moderateScale(11) },

    actions: {
        marginTop: verticalScale(8),
        flexDirection: "row",
        alignItems: "center",
        gap: scale(6),
    },
    btnGhost: {
        flex: 1,
        height: verticalScale(30),
        paddingHorizontal: scale(8),
        borderRadius: scale(8),
        borderWidth: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
    },
    btnGhostTxt: {
        marginLeft: scale(4),
        fontWeight: "700",
        fontSize: moderateScale(10),
    },

    btnPrimary: {
        flex: 1.5,
        height: verticalScale(30),
        borderRadius: scale(8),
        overflow: "hidden",
    },
    btnGradient: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: scale(8),
    },
    btnPrimaryTxt: {
        marginLeft: scale(4),
        fontWeight: "700",
        fontSize: moderateScale(10),
    },

    btnDanger: {
        width: scale(30),
        height: verticalScale(30),
        borderRadius: scale(8),
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center",
    },
    btnDangerTxt: {
        marginLeft: scale(6),
        fontWeight: "800",
        fontSize: moderateScale(12),
    },
});

const specStyles = StyleSheet.create({
    wrap: {
        flexDirection: "row",
        alignItems: "center",
        paddingRight: scale(10),
        marginBottom: verticalScale(6),
    },
    txt: {
        marginLeft: scale(6),
        fontSize: moderateScale(11),
        fontWeight: "700",
        maxWidth: scale(120),
    },
});

// New premium SpecCard styles
const specCardStyles = StyleSheet.create({
    wrap: {
        flex: 1,
        alignItems: "center",
        paddingVertical: verticalScale(3),
        paddingHorizontal: scale(2),
        borderRadius: scale(8),
        borderWidth: 1,
        marginHorizontal: scale(2),
    },
    iconWrap: {
        width: scale(20),
        height: scale(20),
        borderRadius: scale(8),
        alignItems: "center",
        justifyContent: "center",
        marginBottom: verticalScale(3),
    },
    value: {
        fontSize: moderateScale(11),
        fontWeight: "800",
    },
    label: {
        fontSize: moderateScale(8),
        fontWeight: "600",
        marginTop: verticalScale(1),
        textAlign: "center",
    },
    textRow: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: verticalScale(6),
    },
});

const tagStyles = StyleSheet.create({
    wrap: {
        paddingHorizontal: scale(8),
        paddingVertical: verticalScale(4),
        borderRadius: scale(14),
    },
    txt: { fontSize: moderateScale(10), fontWeight: "800" },
});

const dotStyles = StyleSheet.create({
    wrap: {
        position: "absolute",
        top: verticalScale(115),
        alignSelf: "center",
        paddingHorizontal: scale(8),
        paddingVertical: verticalScale(3),
        borderRadius: scale(12),
        flexDirection: "row",
        gap: scale(4),
    },
    dot: {
        width: scale(14),
        height: scale(4),
        borderRadius: scale(4),
        borderWidth: 0,
    },
});

const modalStyles = StyleSheet.create({
    backdrop: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.45)",
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: scale(20),
    },
    card: {
        width: "100%",
        borderRadius: scale(16),
        borderWidth: 1,
        paddingVertical: verticalScale(18),
        paddingHorizontal: scale(16),
        alignItems: "center",
    },
    title: {
        fontSize: moderateScale(18),
        fontWeight: "800",
        marginTop: verticalScale(10),
    },
    message: {
        fontSize: moderateScale(13),
        textAlign: "center",
        marginTop: verticalScale(6),
    },
    actions: {
        flexDirection: "row",
        marginTop: verticalScale(16),
        width: "100%",
    },
    btnGhost: {
        flex: 1,
        height: verticalScale(36),
        borderRadius: scale(10),
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center",
        marginRight: scale(8),
    },
    btnGhostTxt: {
        fontSize: moderateScale(13),
        fontWeight: "700",
    },
    btnPrimary: {
        flex: 1,
        height: verticalScale(36),
        borderRadius: scale(10),
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "row",
        gap: scale(6),
    },
    btnPrimaryTxt: {
        fontSize: moderateScale(13),
        fontWeight: "800",
        marginLeft: scale(6),
    },
});

const emptyStyles = StyleSheet.create({
    wrap: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: scale(24),
        bottom: TAB_BAR_SPACE,
    },
    title: {
        fontSize: moderateScale(18),
        fontWeight: "800",
        marginTop: verticalScale(10),
    },
    subtitle: {
        fontSize: moderateScale(13),
        textAlign: "center",
        marginTop: verticalScale(6),
    },
    btn: {
        marginTop: verticalScale(16),
        paddingHorizontal: scale(18),
        height: verticalScale(38),
        borderRadius: scale(20),
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
    },
    btnTxt: {
        fontSize: moderateScale(13),
        fontWeight: "800",
        marginLeft: scale(6),
    },
});



