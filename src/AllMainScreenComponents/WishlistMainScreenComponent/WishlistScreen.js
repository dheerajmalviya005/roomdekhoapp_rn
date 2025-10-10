import React, { useMemo, useState, useCallback } from "react";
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
    StatusBar
} from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { useTheme } from "../../Constant/theme";
import frame from '../../Assets/Images/download (2).jpg'
import frame1 from '../../Assets/Images/download (1).jpg'
import frame2 from '../../Assets/Images/download.jpg'
const RAW_WISHLIST = [
    {
        id: "w1",
        title: "City View Residency",
        area: "Near ABC Univ",
        price: 11500,
        priceText: "₹11,500/mo",
        rating: 4.6,
        distance: "0.8 km",
        verified: true,
        tags: ["Apartment", "Bills incl."],
        img: frame,
    },
    {
        id: "w2",
        title: "Green Park Studios",
        area: "5 min from campus",
        price: 14000,
        priceText: "₹14,000/mo",
        rating: 4.9,
        distance: "0.5 km",
        verified: true,
        tags: ["Studio", "Ensuite"],
        img: frame1,
    },
    {
        id: "w3",
        title: "Riverside PG",
        area: "Downtown",
        price: 9500,
        priceText: "₹9,500/mo",
        rating: 4.2,
        distance: "2.2 km",
        verified: false,
        tags: ["Shared", "Budget"],
        img: frame1,
    },
    {
        id: "w4",
        title: "Campus Corner",
        area: "Main Street",
        price: 10500,
        priceText: "₹10,500/mo",
        rating: 4.3,
        distance: "1.1 km",
        verified: false,
        tags: ["Apartment"],
        img: frame,
    },
    {
        id: "w5",
        title: "Skyline Studios",
        area: "Tech Park",
        price: 15000,
        priceText: "₹15,000/mo",
        rating: 4.8,
        distance: "1.7 km",
        verified: true,
        tags: ["Studio", "Premium"],
        img: frame1,
    },
];

const CHIP_PRESETS = [
    { id: "all", label: "All" },
    { id: "near", label: "Near campus" },
    { id: "verified", label: "Verified" },
    { id: "budget", label: "Budget < ₹12k" },
];

export default function WishlistScreen({ navigation }) {
    const { theme: T, themeName } = useTheme();
    const [query, setQuery] = useState("");
    const [chip, setChip] = useState("all");
    const [sortKey, setSortKey] = useState("recent");
    const [items, setItems] = useState(RAW_WISHLIST);

    const filtered = useMemo(() => {
        let list = [...items];

        if (query.trim()) {
            const q = query.trim().toLowerCase();
            list = list.filter(
                (p) =>
                    p.title.toLowerCase().includes(q) ||
                    p.area.toLowerCase().includes(q) ||
                    (p.tags || []).some((t) => t.toLowerCase().includes(q))
            );
        }

        if (chip === "near") {
            list = list.filter((p) => parseFloat(p.distance) <= 1.2);
        } else if (chip === "verified") {
            list = list.filter((p) => p.verified);
        } else if (chip === "budget") {
            list = list.filter((p) => p.price <= 12000);
        }

        if (sortKey === "priceAsc") list.sort((a, b) => a.price - b.price);
        if (sortKey === "priceDesc") list.sort((a, b) => b.price - a.price);
        if (sortKey === "ratingDesc") list.sort((a, b) => b.rating - a.rating);

        return list;
    }, [items, query, chip, sortKey]);

    const removeItem = useCallback((id) => {
        setItems((prev) => prev.filter((x) => x.id !== id));
    }, []);

    const confirmRemove = (id, title) => {
        Alert.alert("Remove from wishlist?", title, [
            { text: "Cancel", style: "cancel" },
            { text: "Remove", style: "destructive", onPress: () => removeItem(id) },
        ]);
    };

    const renderChip = ({ item }) => {
        const active = chip === item.id;
        return (
            <TouchableOpacity
                onPress={() => setChip(item.id)}
                style={[
                    s.chip,
                    {
                        backgroundColor: active ? T.primary : T.chipBg,
                        borderColor: active ? T.primary : T.border,
                    },
                ]}
            >
                <Text style={[s.chipTxt, { color: active ? T.onPrimary : T.chipText }]}>
                    {item.label}
                </Text>
            </TouchableOpacity>
        );
    };

    const renderCard = ({ item, index }) => {
        return (
            <View
                style={[
                    s.card,
                    {
                        backgroundColor: T.elevated,
                        borderColor: T.border,
                        marginLeft: index % 2 === 0 ? scale(16) : scale(8),
                        marginRight: index % 2 === 0 ? scale(8) : scale(16),
                    },
                ]}
            >
                <View style={s.imageWrap}>
                    <Image
                        source={item.img}
                        style={s.cardImg}
                        resizeMode="cover"
                        accessible
                        accessibilityLabel={item.title}
                    />

                    <View style={s.topOverRow}>
                        {item.verified && (
                            <View style={[s.verifyBadge, { backgroundColor: T.success }]}>
                                <MaterialCommunityIcons
                                    name="shield-check"
                                    size={moderateScale(12)}
                                    color={T.onSuccess}
                                />
                                <Text style={[s.verifyTxt, { color: T.onSuccess }]}>Verified</Text>
                            </View>
                        )}

                        <TouchableOpacity
                            style={[s.iconPill, { backgroundColor: T.surface + "B3" }]}
                            onPress={() => confirmRemove(item.id, item.title)}
                        >
                            <MaterialCommunityIcons
                                name="heart"
                                size={moderateScale(16)}
                                color={T.error}
                            />
                            <Text style={[s.iconPillTxt, { color: T.onSurface }]}>Saved</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={[s.imgBottom, { backgroundColor: T.overlay }]}>
                        <View style={{ flexDirection: "row", alignItems: "center" }}>
                            <MaterialCommunityIcons name="star" size={moderateScale(14)} color="#FFD166" />
                            <Text style={[s.ratingTxt, { color: "#fff" }]}>{item.rating.toFixed(1)}</Text>
                        </View>
                        <View style={{ flexDirection: "row", alignItems: "center" }}>
                            <MaterialCommunityIcons name="map-marker" size={moderateScale(14)} color="#fff" />
                            <Text style={[s.distTxt, { color: "#fff" }]}>{item.distance}</Text>
                        </View>
                    </View>
                </View>

                <View style={{ paddingHorizontal: scale(10), paddingVertical: verticalScale(8) }}>
                    <Text style={[s.title, { color: T.onBackground }]} numberOfLines={1}>
                        {item.title}
                    </Text>
                    <Text style={[s.area, { color: T.muted }]} numberOfLines={1}>
                        {item.area}
                    </Text>

                    <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: verticalScale(6) }}>
                        {(item.tags || []).slice(0, 2).map((tg) => (
                            <View
                                key={tg}
                                style={[
                                    s.tag,
                                    { backgroundColor: T.surface, borderColor: T.border },
                                ]}
                            >
                                <Text style={[s.tagTxt, { color: T.onBackground }]}>{tg}</Text>
                            </View>
                        ))}
                    </View>

                    <View style={s.metaRow}>
                        <Text style={[s.price, { color: T.onBackground }]}>{item.priceText}</Text>
                        <View style={{ flexDirection: "row" }}>
                            <TouchableOpacity
                                style={[s.linkBtn]}
                                onPress={() => navigation?.navigate?.("PropertyDetail", { id: item.id })}
                            >
                                <Text style={[s.linkTxt, { color: T.link }]}>Details</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[s.primaryBtn, { backgroundColor: T.primary }]}
                                onPress={() => { }}
                            >
                                <Text style={[s.primaryTxt, { color: T.onPrimary }]}>Book</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </View>
        );
    };

    const Empty = () => (
        <View style={[s.emptyWrap]}>
            <View style={[s.emptyIcon, { backgroundColor: T.surface }]}>
                <MaterialCommunityIcons name="heart-outline" size={moderateScale(26)} color={T.muted} />
            </View>
            <Text style={[s.emptyTitle, { color: T.onBackground }]}>No saved properties yet</Text>
            <Text style={[s.emptySub, { color: T.muted }]}>
                Tap the heart on a property to add it to your wishlist.
            </Text>
            <TouchableOpacity
                onPress={() => setChip("all")}
                style={[s.exploreBtn, { backgroundColor: T.primary }]}
            >
                <Text style={[s.exploreTxt, { color: T.onPrimary }]}>Explore properties</Text>
            </TouchableOpacity>
        </View>
    );

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: T.background }}>
            <StatusBar
                barStyle={themeName === "dark" ? "light-content" : "dark-content"}
                backgroundColor={T.background}
            />
            <View style={[s.header, { backgroundColor: T.background }]}>
                {/* left back */}
                <TouchableOpacity
                    style={[s.iconBtn, { backgroundColor: T.surface }]}
                    onPress={() => navigation?.goBack?.()}
                >
                    <MaterialCommunityIcons name="arrow-left" size={moderateScale(20)} color={T.onBackground} />
                </TouchableOpacity>

                {/* centered title */}
                <Text style={[s.headerTitle, { color: T.onBackground }]}>Wishlist</Text>

                {/* right spacer */}
                <View style={[s.iconBtn, { opacity: 0 }]} />
            </View>

            {/* search + sort */}
            <View style={s.searchRow}>
                <View style={[s.searchBox, { backgroundColor: T.surface }]}>
                    <MaterialCommunityIcons name="magnify" size={moderateScale(20)} color={T.muted} />
                    <TextInput
                        value={query}
                        onChangeText={setQuery}
                        placeholder="Search wishlist"
                        placeholderTextColor={T.muted}
                        style={[s.searchInput, { color: T.onBackground }]}
                    />
                </View>

                <TouchableOpacity
                    style={[s.sortBtn, { backgroundColor: T.surface }]}
                    onPress={() =>
                        setSortKey((prev) =>
                            prev === "recent"
                                ? "priceAsc"
                                : prev === "priceAsc"
                                    ? "priceDesc"
                                    : prev === "priceDesc"
                                        ? "ratingDesc"
                                        : "recent"
                        )
                    }
                >
                    <MaterialCommunityIcons name="tune-vertical" size={moderateScale(18)} color={T.onBackground} />
                    <Text style={[s.sortTxt, { color: T.onBackground }]} numberOfLines={1}>
                        {sortKey === "recent"
                            ? "Recently added"
                            : sortKey === "priceAsc"
                                ? "Price: Low to High"
                                : sortKey === "priceDesc"
                                    ? "Price: High to Low"
                                    : "Top Rated"}
                    </Text>
                </TouchableOpacity>
            </View>

            {/* chips bar */}
            <FlatList
                data={CHIP_PRESETS}
                keyExtractor={(c) => c.id}
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ marginTop: verticalScale(8) }}
                contentContainerStyle={{ paddingHorizontal: scale(16) }}
                renderItem={renderChip}
            />

            {/* results count */}
            <View style={{ paddingHorizontal: scale(16), marginTop: verticalScale(8) }}>
                <Text style={{ color: T.muted, fontSize: moderateScale(12) }}>
                    {filtered.length} saved {filtered.length === 1 ? "property" : "properties"}
                </Text>
            </View>

            {/* GRID */}
            <FlatList
                data={filtered}
                keyExtractor={(item) => item.id}
                numColumns={2}
                showsVerticalScrollIndicator={false}
                columnWrapperStyle={{ marginTop: verticalScale(12) }}
                contentContainerStyle={{ paddingBottom: verticalScale(28), paddingTop: verticalScale(8) }}
                renderItem={renderCard}
                ListEmptyComponent={Empty}
            />
        </SafeAreaView>
    );
}

/* -------------------------- STYLES -------------------------- */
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
    },
    headerTitle: {
        flex: 1,
        textAlign: "center",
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
        fontSize: moderateScale(12),
        fontWeight: "700",
        maxWidth: scale(140),
    },

    chip: {
        borderWidth: 1,
        paddingHorizontal: scale(12),
        paddingVertical: verticalScale(8),
        borderRadius: scale(20),
        marginRight: scale(8),
    },
    chipTxt: { fontSize: moderateScale(12), fontWeight: "800" },

    card: {
        // width: (/* width calc handled via margins in renderItem */) 0, // placeholder so we don't put naked string
        borderRadius: scale(14),
        borderWidth: 1,
        overflow: "hidden",
    },
    imageWrap: {
        width: "100%",
        height: verticalScale(120),
        overflow: "hidden",
        borderTopLeftRadius: scale(14),
        borderTopRightRadius: scale(14),
    },
    cardImg: {
        ...StyleSheet.absoluteFillObject,
        borderRadius: scale(10),
    },

    topOverRow: {
        position: "absolute",
        top: scale(8),
        left: scale(8),
        right: scale(8),
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    verifyBadge: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: scale(8),
        paddingVertical: verticalScale(4),
        borderRadius: scale(18),
    },
    verifyTxt: { marginLeft: scale(4), fontSize: moderateScale(10), fontWeight: "800" },

    iconPill: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: scale(8),
        paddingVertical: verticalScale(4),
        borderRadius: scale(18),
    },
    iconPillTxt: { marginLeft: scale(6), fontSize: moderateScale(10), fontWeight: "700" },

    imgBottom: {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        paddingHorizontal: scale(8),
        paddingVertical: verticalScale(6),
        flexDirection: "row",
        justifyContent: "space-between",
    },
    ratingTxt: { marginLeft: scale(4), fontSize: moderateScale(12), fontWeight: "800" },
    distTxt: { marginLeft: scale(4), fontSize: moderateScale(12), fontWeight: "700" },

    title: { fontWeight: "800", fontSize: moderateScale(14) },
    area: { marginTop: verticalScale(2), fontSize: moderateScale(11) },

    tag: {
        paddingHorizontal: scale(8),
        paddingVertical: verticalScale(4),
        borderRadius: scale(16),
        borderWidth: 1,
        marginRight: scale(6),
        marginBottom: verticalScale(6),
    },
    tagTxt: { fontSize: moderateScale(10), fontWeight: "700" },

    metaRow: {
        marginTop: verticalScale(8),
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    price: { fontSize: moderateScale(13), fontWeight: "800" },

    linkBtn: {
        height: verticalScale(32),
        paddingHorizontal: scale(10),
        borderRadius: scale(8),
        alignItems: "center",
        justifyContent: "center",
        marginRight: scale(6),
    },
    linkTxt: { fontSize: moderateScale(12), fontWeight: "800" },

    primaryBtn: {
        height: verticalScale(32),
        paddingHorizontal: scale(12),
        borderRadius: scale(8),
        alignItems: "center",
        justifyContent: "center",
    },
    primaryTxt: { fontSize: moderateScale(12), fontWeight: "800" },

    // empty state
    emptyWrap: {
        alignItems: "center",
        marginTop: verticalScale(60),
        paddingHorizontal: scale(24),
    },
    emptyIcon: {
        width: scale(56),
        height: scale(56),
        borderRadius: scale(16),
        alignItems: "center",
        justifyContent: "center",
    },
    emptyTitle: { marginTop: verticalScale(12), fontWeight: "800", fontSize: moderateScale(16) },
    emptySub: { marginTop: verticalScale(6), textAlign: "center", fontSize: moderateScale(12) },
    exploreBtn: {
        marginTop: verticalScale(14),
        paddingHorizontal: scale(14),
        paddingVertical: verticalScale(10),
        borderRadius: scale(10),
    },
    exploreTxt: { fontSize: moderateScale(12), fontWeight: "800" },
});
