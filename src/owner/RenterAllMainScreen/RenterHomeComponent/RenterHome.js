import React, { useMemo, useState, useRef } from "react";
import {
    SafeAreaView,
    View,
    Text,
    TextInput,
    TouchableOpacity,
    FlatList,
    Image,
    StyleSheet,
    Alert,
    StatusBar,
    ScrollView
} from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { useTheme } from "../../../Constant/theme";
import ConfirmModal from '../ModelCoponent/DeleteModel'
import BellBadge from '../../../AllMainScreenComponents/Notifications/BellBadge'

const INR = (n) =>
    typeof n === "number"
        ? "₹" + n.toLocaleString("en-IN")
        : "₹0";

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

const toTitle = (s) => (s || "").replace(/_/g, " ").toLowerCase().replace(/(^|\s)\S/g, (t) => t.toUpperCase());

const ONLINE_IMAGES_BY_TYPE = {
    exterior: [
        "https://picsum.photos/id/1003/800/480",
        "https://picsum.photos/id/1016/800/480",
        "https://picsum.photos/id/1020/800/480",
    ],
    "living room": [
        "https://picsum.photos/id/1067/800/480",
        "https://picsum.photos/id/1043/800/480",
        "https://picsum.photos/id/1050/800/480",
    ],
    bedroom: [
        "https://picsum.photos/id/1011/800/480",
        "https://picsum.photos/id/1012/800/480",
        "https://picsum.photos/id/1013/800/480",
    ],
    kitchen: [
        "https://picsum.photos/id/292/800/480",
        "https://picsum.photos/id/1080/800/480",
        "https://picsum.photos/id/1084/800/480",
    ],
    bathroom: [
        "https://picsum.photos/id/1025/800/480",
        "https://picsum.photos/id/1027/800/480",
        "https://picsum.photos/id/1028/800/480",
    ],
};

const ROOM_TYPES = ["exterior", "living room", "bedroom", "kitchen", "bathroom"];


const roomImages = (seed = "", _tags = []) => {
    const n = Math.max(0, String(seed).length);
    return ROOM_TYPES.map((t, i) => {
        const pool = ONLINE_IMAGES_BY_TYPE[t];
        const idx = (n + i) % pool.length;
        return pool[idx];
    });
};


const MOCK = [
    {
        title: "City View Residency",
        description: "Corner apartment with ample light",
        rent: 11500,
        deposit: 30000,
        availability_from: "2025-10-18",
        bedrooms: 2,
        sqft_area: 820,
        furnished_type: "SEMI_FURNISHED",
        floor: 4,
        living_preference: "INDEPENDENT",
        tenant_preferences: ["FAMILY"],
        images: roomImages("city-view", ["apartment", "modern"]),
        amenities: ["Wi-Fi", "Laundry", "Gym", "CCTV"],
        rules: ["No smoking indoor"],
        location_address: "Near ABC University",
        location_lat: 28.61,
        location_long: 77.21,
        area: "Downtown",
        published: true,
        id: "L1",
    },
    {
        title: "Green Park Studios",
        description: "Compact studio close to campus",
        rent: 14000,
        deposit: 25000,
        availability_from: "2025-10-01",
        bedrooms: 1,
        sqft_area: 420,
        furnished_type: "FURNISHED",
        floor: 2,
        living_preference: "INDEPENDENT",
        tenant_preferences: ["FAMILY"],
        images: roomImages("green-park", ["studio", "compact"]),
        amenities: ["Wi-Fi", "Study Room"],
        rules: [],
        location_address: "5 mins from campus",
        location_lat: 28.61,
        location_long: 77.21,
        area: "Green Park",
        published: true,
        id: "L2",
    },
    {
        title: "Riverside PG",
        description: "Budget rooms riverside",
        rent: 9000,
        deposit: 10000,
        availability_from: "2025-11-05",
        bedrooms: 1,
        sqft_area: 300,
        furnished_type: "UNFURNISHED",
        floor: 1,
        living_preference: "INDEPENDENT",
        tenant_preferences: ["FAMILY"],
        images: roomImages("riverside-pg", ["pg", "budget"]),
        amenities: ["CCTV"],
        rules: ["No pets"],
        location_address: "Riverside",
        location_lat: 28.61,
        location_long: 77.21,
        area: "Old Town",
        published: false,
        id: "L3",
    },
];
const CHIPS = [
    { id: "all", label: "All" },
    { id: "upcoming", label: "Upcoming" },
    { id: "unpublished", label: "Unpublished" },
    { id: "family", label: "Family-only" },
    { id: "furnished", label: "Furnished" },
];

export default function RenterHome({ navigation }) {
    const { theme: T, themeName } = useTheme();
    const [query, setQuery] = useState("");
    const [chip, setChip] = useState("all");
    const [sortKey, setSortKey] = useState("recent");
    const [data, setData] = useState(MOCK);
    const scrollRef = useRef(null);
    const chipLayouts = useRef({});
    const kpi = useMemo(() => {
        const total = data.length;
        const active = data.filter((x) => x.published).length;
        const upcoming = data.filter((x) => isUpcoming(x.availability_from)).length;
        const unpublished = data.filter((x) => !x.published).length;
        return { total, active, upcoming, unpublished };
    }, [data]);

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

        if (chip === "upcoming") list = list.filter((x) => isUpcoming(x.availability_from));
        if (chip === "unpublished") list = list.filter((x) => !x.published);
        if (chip === "family") list = list.filter((x) => (x.tenant_preferences || []).includes("FAMILY"));
        if (chip === "furnished") list = list.filter((x) => (x.furnished_type || "").includes("FURNISHED"));

        if (sortKey === "rentAsc") list.sort((a, b) => a.rent - b.rent);
        if (sortKey === "rentDesc") list.sort((a, b) => b.rent - a.rent);
        if (sortKey === "areaAsc") list.sort((a, b) => (a.area || "").localeCompare(b.area || ""));
        if (sortKey === "areaDesc") list.sort((a, b) => (b.area || "").localeCompare(a.area || ""));

        return list;
    }, [data, query, chip, sortKey]);

    const togglePublish = (id) => {
        setData((prev) =>
            prev.map((x) => (x.id === id ? { ...x, published: !x.published } : x))
        );
    };

    const [confirm, setConfirm] = useState({ open: false, id: null, title: "" });

    const deleteListing = (id, title) => {
        setConfirm({ open: true, id, title });
    };
    const onConfirmDelete = () => {
        setData((prev) => prev.filter((x) => x.id !== confirm.id));
        setConfirm({ open: false, id: null, title: "" });
    };
    const onCancelDelete = () => setConfirm({ open: false, id: null, title: "" });



    const renderChip = (id, label) => {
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
                style={{ marginRight: scale(8) }}
            >
                <TouchableOpacity
                    onPress={handlePress}
                    style={[
                        s.chip,
                        active
                            ? {
                                backgroundColor: T.primary,
                                borderColor: T.primary,
                                transform: [{ scale: 1.02 }],
                                shadowColor: T.shadow,
                                shadowOpacity: 0.1,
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
                    <Text style={[s.chipTxt, { color: active ? T.onPrimary : T.chipText }]}>{label}</Text>
                </TouchableOpacity>

                {active ? <View style={[s.activeUnderline, { backgroundColor: T.primary }]} /> : null}
            </View>
        );
    };


    const renderItem = ({ item }) => {
        const diff = daysFromToday(item.availability_from);
        const upcoming = isUpcoming(item.availability_from);
        const availableNow = isAvailableNow(item.availability_from);
        const imgSrc =
            item.images && item.images.length
                ? { uri: item.images[0] }
                : null;

        return (
            <View style={[s.card, { backgroundColor: T.elevated, borderColor: T.border }]}>
                <View style={s.thumbWrap}>
                    <ImageCarousel images={item.images || []} T={T} />

                </View>

                <View style={s.cardBody}>
                    <Text style={[s.title, { color: T.onBackground }]} numberOfLines={1}>
                        {item.title || "Untitled"}
                    </Text>
                    <Text style={[s.sub, { color: T.muted }]} numberOfLines={1}>
                        {(item.area ? item.area + " • " : "") + (item.location_address || "—")}
                    </Text>

                    <View style={s.row}>
                        <Text style={[s.price, { color: T.onBackground }]}>{INR(item.rent)}/mo</Text>
                        <Text style={[s.mini, { color: T.muted }]}>Deposit {INR(item.deposit)}</Text>
                    </View>

                    <View style={s.specs}>
                        <Spec icon="bed" label={`${item.bedrooms || 0} BR`} T={T} />
                        <Spec icon="ruler-square" label={`${item.sqft_area || 0} sqft`} T={T} />
                        <Spec icon="sofa" label={toTitle(item.furnished_type || "—")} T={T} />
                        <Spec icon="stairs" label={`Floor ${item.floor ?? "—"}`} T={T} />
                    </View>

                    <View style={s.specs}>
                        <Spec icon="account-group" label={(item.tenant_preferences || []).join(", ") || "—"} T={T} />
                        <Spec icon="home-city" label={toTitle(item.living_preference || "—")} T={T} />
                        <Spec icon="playlist-check" label={`${(item.amenities || []).length} amenities`} T={T} />
                        <Spec icon="book-check" label={`${(item.rules || []).length} rules`} T={T} />
                    </View>

                    <View style={s.availabilityRow}>
                        {availableNow && (
                            <Tag color={T.success} textColor={T.onSuccess} label="Available now" />
                        )}
                        {upcoming && (
                            <Tag color={T.info} textColor={T.onPrimary} label={`Available in ${diff}d`} />
                        )}
                        {!availableNow && !upcoming && (
                            <Tag color={T.muted} textColor={T.onBackground} label="—" />
                        )}
                        <Text style={[s.dateTxt, { color: T.muted }]}>
                            From {item.availability_from || "—"}
                        </Text>
                    </View>

                    <View style={s.actions}>
                        <TouchableOpacity
                            style={[s.btnGhost, { borderColor: T.border }]}
                            onPress={() => navigation?.navigate?.("EditRoomScreen", { id: item.id })}
                        >
                            <MaterialCommunityIcons name="pencil" size={moderateScale(16)} color={T.onBackground} />
                            <Text style={[s.btnGhostTxt, { color: T.onBackground }]}>Edit</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[s.btnPrimary, { backgroundColor: item.published ? T.warning : T.primary }]}
                            onPress={() => togglePublish(item.id)}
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
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[s.btnDanger, { backgroundColor: T.error }]}
                            onPress={() => deleteListing(item.id, item.title)}
                        >
                            <MaterialCommunityIcons name="delete-outline" size={moderateScale(16)} color={T.onError} />
                            <Text style={[s.btnDangerTxt, { color: T.onError }]}>Delete</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        );
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: T.background, }}>
            <StatusBar
                barStyle={themeName === "dark" ? "light-content" : "dark-content"}
                backgroundColor={T.background}
            />
            <View style={s.header}>
                <View style={s.locationBar}>
                    <MaterialCommunityIcons
                        name="map-marker-outline"
                        size={moderateScale(18)}
                        color={T.primary}
                    />
                    <Text
                        style={[s.locationTxt, { color: T.onBackground }]}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        Your city • Choose campus/location
                    </Text>
                </View>

                <View style={s.headerIcons}>
                    <BellBadge
                        count={3}
                        iconColor={T.onPrimary}
                        badgeBg={T.primary}
                        badgeTextColor={T.onPrimary}
                        containerStyle={[s.hIcon, { backgroundColor: T.accent }]}
                        onPress={() => navigation.navigate("NotificationScreen")}
                        accessibilityLabel="Open notifications"
                    />
                    {/* <TouchableOpacity style={[s.hIcon, { backgroundColor: T.accent }]}>
                        <MaterialCommunityIcons name="account-outline" size={moderateScale(17)} color={T.onPrimary} />
                    </TouchableOpacity> */}
                </View>
            </View>

            <View style={{ paddingHorizontal: scale(16), marginTop: verticalScale(6) }}>
                <ScrollView
                    ref={scrollRef}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ flexDirection: "row", alignItems: "center", paddingRight: scale(16) }}
                >
                    {CHIPS.map(c => renderChip(c.id, c.label))}
                </ScrollView>
            </View>


            <FlatList
                data={filtered}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: scale(16), paddingBottom: verticalScale(20), paddingTop: verticalScale(10) }}
                ItemSeparatorComponent={() => <View style={{ height: verticalScale(10) }} />}
            />
            <ConfirmModal
                visible={confirm.open}
                title="Delete listing?"
                subtitle={`"${confirm.title}" will be permanently removed.`}
                confirmText="Delete"
                cancelText="Cancel"
                danger
                onCancel={onCancelDelete}
                onConfirm={onConfirmDelete}
            />
        </SafeAreaView>
    );
}

function Spec({ icon, label, T }) {
    return (
        <View style={specStyles.wrap}>
            <MaterialCommunityIcons name={icon} size={moderateScale(14)} color={T.muted} />
            <Text style={[specStyles.txt, { color: T.onBackground }]} numberOfLines={1}>
                {label}
            </Text>
        </View>
    );
}
function Tag({ color, textColor, label }) {
    return (
        <View style={[tagStyles.wrap, { backgroundColor: color }]}>
            <Text style={[tagStyles.txt, { color: textColor }]} numberOfLines={1}>{label}</Text>
        </View>
    );
}
function ImageCarousel({ images = [], T }) {
    const [idx, setIdx] = useState(0);
    const [w, setW] = useState(0);
    const scrollRef = useRef(null);

    const hasImages = Array.isArray(images) && images.length > 0;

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

    if (!hasImages) {
        return (
            <View style={[s.thumbWrap, { backgroundColor: T.surface, alignItems: "center", justifyContent: "center" }]}>
                <MaterialCommunityIcons name="image-off-outline" size={moderateScale(22)} color={T.muted} />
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
                {images.map((uri, i) => (
                    <Image
                        key={i}
                        source={{ uri }}
                        style={[s.thumb, { width: w }]}
                        resizeMode="cover"
                    />
                ))}
            </ScrollView>

            <View style={[dotStyles.wrap, { backgroundColor: T.dotBackdrop }]}>
                {images.map((_, i) => (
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
        paddingTop: verticalScale(6),
        paddingBottom: verticalScale(8),
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginTop: 30,
    },

    locationBar: {
        flex: 1,
        minWidth: 0,
        flexDirection: "row",
        alignItems: "center",
    },

    locationTxt: {
        flex: 1,
        marginLeft: scale(6),
        fontSize: moderateScale(12),
        fontWeight: "600",
    },

    headerIcons: {
        flexDirection: "row",
        alignItems: "center",
        marginLeft: scale(10),
    },

    hIcon: {
        width: scale(26),
        height: scale(26),
        borderRadius: scale(18),
        alignItems: "center",
        justifyContent: "center",
        marginLeft: scale(8),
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

    activeUnderline: {
        height: 2,
        borderRadius: 2,
        marginTop: verticalScale(4),
    },


    card: {
        borderRadius: scale(14),
        borderWidth: 1,
        overflow: "hidden",
        flexDirection: "column",
    },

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

    cardBody: {
        flex: 1,
        paddingHorizontal: scale(10),
        paddingVertical: verticalScale(10),
    },
    title: { fontWeight: "800", fontSize: moderateScale(20) },
    sub: { marginTop: verticalScale(2), fontSize: moderateScale(14) },

    row: { marginTop: verticalScale(6), flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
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
        marginTop: verticalScale(10),
        flexDirection: "row",
        alignItems: "center",
        justifyContent: 'space-between',
        flex: 1
    },
    btnGhost: {
        flex: 1,
        height: verticalScale(24),
        paddingHorizontal: scale(10),
        borderRadius: scale(8),
        borderWidth: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        marginRight: scale(6),
    },
    btnGhostTxt: { marginLeft: scale(6), fontWeight: "800", fontSize: moderateScale(12) },

    btnPrimary: {
        flex: 1,
        height: verticalScale(24),
        paddingHorizontal: scale(10),
        borderRadius: scale(8),
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        marginRight: scale(6),
    },
    btnPrimaryTxt: { marginLeft: scale(6), fontWeight: "800", fontSize: moderateScale(12) },

    btnDanger: {
        flex: 1,
        height: verticalScale(24),
        paddingHorizontal: scale(10),
        borderRadius: scale(8),
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
    },
    btnDangerTxt: { marginLeft: scale(6), fontWeight: "800", fontSize: moderateScale(12) },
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
        top: verticalScale(165),
        alignSelf: "center",
        paddingHorizontal: scale(8),
        paddingVertical: verticalScale(4),
        borderRadius: scale(20),
        flexDirection: "row",
        gap: scale(6),
    },
    dot: {
        width: scale(18),
        height: scale(8),
        borderRadius: scale(8),
        borderWidth: 1,
    },
});
