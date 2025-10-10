import React, { useMemo, useState } from "react";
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
    Dimensions
} from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { useTheme } from "../../../Constant/theme";
import Frame from '../../../Assets/Images/download (2).jpg'
import Frame1 from '../../../Assets/Images/download (1).jpg'
import Frame2 from '../../../Assets/Images/download.jpg'

const RAW_PROPERTIES = [
    {
        id: "p1",
        title: "City View Residency",
        area: "Near ABC Univ",
        price: 11500,
        priceText: "₹11,500/mo",
        rating: 4.6,
        distance: "0.8 km",
        verified: true,
        img: Frame,
    },
    {
        id: "p2",
        title: "Green Park Studios",
        area: "5 min from campus",
        price: 14000,
        priceText: "₹14,000/mo",
        rating: 4.9,
        distance: "0.5 km",
        verified: true,
        img: Frame1,
    },
    {
        id: "p3",
        title: "Riverside PG",
        area: "Downtown",
        price: 9500,
        priceText: "₹9,500/mo",
        rating: 4.2,
        distance: "2.2 km",
        verified: false,
        img: Frame2,
    },
    {
        id: "p4",
        title: "Lakeside Living",
        area: "Near XYZ Univ",
        price: 12500,
        priceText: "₹12,500/mo",
        rating: 4.4,
        distance: "1.1 km",
        verified: true,
        img: Frame2,
    },
    {
        id: "p5",
        title: "Campus Corner",
        area: "Main Street",
        price: 10500,
        priceText: "₹10,500/mo",
        rating: 4.1,
        distance: "0.9 km",
        verified: false,
        img: Frame,
    },
    {
        id: "p6",
        title: "Skyline Studios",
        area: "Tech Park",
        price: 15000,
        priceText: "₹15,000/mo",
        rating: 4.8,
        distance: "1.7 km",
        verified: true,
        img: Frame,
    },
];

const CHIP_PRESETS = [
    { id: "c1", label: "Verified" },
    { id: "c2", label: "Budget < ₹12k" },
    { id: "c3", label: "Near campus" },
    { id: "c4", label: "Studio" },
    { id: "c5", label: "Shared" },
];

export default function FeaturedListScreen({ navigation }) {
    const { theme: T, themeName } = useTheme();
    const [query, setQuery] = useState("");
    const [activeChips, setActiveChips] = useState(["c1"]);
    const [sortKey, setSortKey] = useState("reco");
    const { width: SCREEN_W } = Dimensions.get("window");


    const [liked, setLiked] = useState({});
    const toggleLike = (id) => setLiked((p) => ({ ...p, [id]: !p[id] }));


    const H_PADDING = scale(10);
    const GUTTER = scale(1);
    const CARD_W = Math.floor((SCREEN_W - (H_PADDING * 2) - GUTTER) / 2);
    const filtered = useMemo(() => {
        let list = [...RAW_PROPERTIES];

        if (query.trim()) {
            const q = query.trim().toLowerCase();
            list = list.filter(
                (p) =>
                    p.title.toLowerCase().includes(q) ||
                    p.area.toLowerCase().includes(q)
            );
        }

        const has = (id) => activeChips.includes(id);
        if (has("c1")) list = list.filter((p) => p.verified);
        if (has("c2")) list = list.filter((p) => p.price <= 12000);
        if (has("c3")) list = list.filter((p) => {
            const km = parseFloat((p.distance || "0").replace(" km", ""));
            return !isNaN(km) && km <= 1.2;
        });

        if (sortKey === "priceAsc") list.sort((a, b) => a.price - b.price);
        if (sortKey === "priceDesc") list.sort((a, b) => b.price - a.price);
        if (sortKey === "ratingDesc") list.sort((a, b) => b.rating - a.rating);

        return list;
    }, [query, activeChips, sortKey]);

    const toggleChip = (id) => {
        setActiveChips((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
        );
    };

    const renderCard = ({ item, index }) => {
        return (
            <View
                style={[
                    s.card,
                    {
                        width: CARD_W,
                        backgroundColor: T.elevated,
                        borderColor: T.border,
                        marginBottom: verticalScale(2),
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
                    <TouchableOpacity
                        onPress={() => toggleLike(item.id)}
                        activeOpacity={0.9}
                        style={s.heartBtn}
                        accessibilityRole="button"
                        accessibilityLabel={liked[item.id] ? "Remove from favorites" : "Add to favorites"}
                    >
                        <MaterialCommunityIcons
                            name={liked[item.id] ? "heart" : "heart-outline"}
                            size={moderateScale(18)}
                            color={liked[item.id] ? "#FF385C" : "#FFFFFF"}
                        />
                    </TouchableOpacity>
                    <View style={s.badgeRow}>
                        {item.verified && (
                            <View style={[s.verifyBadge, { backgroundColor: T.success }]}>
                                <MaterialCommunityIcons
                                    name="shield-check"
                                    size={moderateScale(12)}
                                    color={T.onPrimary}
                                />
                                <Text style={[s.verifyTxt, { color: T.onPrimary }]}>
                                    Verified
                                </Text>
                            </View>
                        )}
                    </View>
                    <View style={[s.imgBottom, { backgroundColor: T.overlay }]}>
                        <View style={{ flexDirection: "row", alignItems: "center" }}>
                            <MaterialCommunityIcons
                                name="star"
                                size={moderateScale(14)}
                                color="#FFD166"
                            />
                            <Text style={[s.ratingTxt, { color: "#fff" }]}>
                                {item.rating.toFixed(1)}
                            </Text>
                        </View>
                        <View style={{ flexDirection: "row", alignItems: "center" }}>
                            <MaterialCommunityIcons
                                name="map-marker"
                                size={moderateScale(14)}
                                color="#fff"
                            />
                            <Text style={[s.distTxt, { color: "#fff" }]}>{item.distance}</Text>
                        </View>
                    </View>
                </View>

                <View style={{ paddingHorizontal: scale(10), paddingVertical: verticalScale(8) }}>
                    <Text
                        style={[s.title, { color: T.accent }]}
                        numberOfLines={1}
                    >
                        {item.title}
                    </Text>
                    <Text style={[s.area, { color: T.muted }]} numberOfLines={1}>
                        {item.area}
                    </Text>

                    <View style={s.metaRow}>
                        <Text style={[s.price, { color: T.onBackground }]}>
                            {item.priceText}
                        </Text>

                    </View>
                    <View style={{ flexDirection: "row", marginTop: verticalScale(5), }}>
                        <TouchableOpacity
                            style={[s.linkBtn, { borderColor: T.border }]}
                            onPress={() => { }}
                        >
                            <Text style={[s.linkTxt, { color: T.onBackground }]}>Details</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[s.primaryBtn, { backgroundColor: T.primary }]}
                            onPress={() => { }}
                        >
                            <Text style={[s.primaryTxt, { color: T.onPrimary }]}>
                                Book
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        );
    };

    return (
        <SafeAreaView style={{ flex: 1, marginTop: 60 }}>
            <StatusBar
                barStyle={themeName === "dark" ? "light-content" : "dark-content"}
                backgroundColor={T.background}
            />
            <View style={[s.header,]}>
                <TouchableOpacity
                    style={[s.iconBtn, { backgroundColor: T.accent }]}
                    onPress={() => navigation && navigation.goBack && navigation.goBack()}
                >
                    <MaterialCommunityIcons
                        name="arrow-left"
                        size={moderateScale(30)}
                        color={T.onPrimary}
                    />
                </TouchableOpacity>
                <Text style={[s.headerTitle, { color: T.onBackground }]}>
                    Featured properties
                </Text>

            </View>

            <View style={s.searchRow}>
                <View style={[s.searchBox, { backgroundColor: T.surface }]}>
                    <MaterialCommunityIcons
                        name="magnify"
                        size={moderateScale(20)}
                        color={T.accent}
                    />
                    <TextInput
                        value={query}
                        onChangeText={setQuery}
                        placeholder="Search by property or area"
                        placeholderTextColor={T.muted}
                        style={[s.searchInput, { color: T.onBackground }]}
                    />
                </View>
                <TouchableOpacity
                    style={[s.sortBtn, { backgroundColor: T.primary }]}
                    onPress={() => {
                        setSortKey((prev) =>
                            prev === "reco"
                                ? "priceAsc"
                                : prev === "priceAsc"
                                    ? "priceDesc"
                                    : prev === "priceDesc"
                                        ? "ratingDesc"
                                        : "reco"
                        );
                    }}
                >
                    <MaterialCommunityIcons
                        name="tune-variant"
                        size={moderateScale(25)}
                        color={T.onPrimary}
                    />
                    
                </TouchableOpacity>
            </View>

            <View style={[s.chipsBar]}>
                <FlatList
                    data={CHIP_PRESETS}
                    keyExtractor={(c) => c.id}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ paddingHorizontal: scale(16) }}
                    renderItem={({ item }) => {
                        const active = activeChips.includes(item.id);
                        return (
                            <TouchableOpacity
                                onPress={() => toggleChip(item.id)}
                                style={[
                                    s.chip,
                                    {
                                        backgroundColor: active ? T.primary : T.ripple,
                                        borderColor: active ? T.primary : T.border,
                                    },
                                ]}
                            >
                                <Text
                                    style={[
                                        s.chipTxt,
                                        { color: active ? T.onPrimary : T.chipText },
                                    ]}
                                >
                                    {item.label}
                                </Text>
                            </TouchableOpacity>
                        );
                    }}
                />
            </View>

            <View style={{ paddingHorizontal: scale(16), marginTop: verticalScale(8) }}>
                <Text style={{ color: T.muted, fontSize: moderateScale(18) }}>
                    {filtered.length} results
                </Text>
            </View>

            <FlatList
                data={filtered}
                keyExtractor={(item) => item.id}
                numColumns={2}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                    paddingHorizontal: H_PADDING,
                    paddingBottom: verticalScale(24),
                    paddingTop: verticalScale(8),
                }}
                columnWrapperStyle={{
                    justifyContent: "space-between",
                    marginTop: verticalScale(12),
                }}
                renderItem={renderCard}
            />

        </SafeAreaView>
    );
}

const s = StyleSheet.create({
    header: {
        paddingHorizontal: scale(16),
        paddingVertical: verticalScale(10),
        flexDirection: "row",
        alignItems: "center",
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
        height: verticalScale(34),
    },
    searchInput: {
        flex: 1,
        marginLeft: scale(8),
        fontSize: moderateScale(13),
        paddingVertical: 0,
    },
    sortBtn: {
        marginLeft: scale(10),
        height: verticalScale(34),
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

    chipsBar: {
        marginTop: verticalScale(8),
    },
    chip: {
        borderWidth: 1,
        paddingHorizontal: scale(12),
        paddingVertical: verticalScale(8),
        borderRadius: scale(20),
        marginRight: scale(8),
    },
    chipTxt: {
        fontSize: moderateScale(12),
        fontWeight: "700",
    },

    card: {
        borderRadius: scale(14),
        borderWidth: 1,
        overflow: "hidden",
    },
    imageWrap: {
        width: "100%",
        height: verticalScale(120),
        borderBottomWidth: 0,
        overflow: "hidden",
        borderTopLeftRadius: scale(14),
        borderTopRightRadius: scale(14),
    },
    cardImg: {
        ...StyleSheet.absoluteFillObject,
        borderRadius: scale(10),
    },
    heartBtn: {
        position: "absolute",
        top: scale(8),
        right: scale(8),
        width: scale(32),
        height: scale(32),
        borderRadius: scale(16),
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(0,0,0,0.35)",
    },
    badgeRow: {
        position: "absolute",
        top: scale(8),
        left: scale(8),
        right: scale(8),
        flexDirection: "row",
        justifyContent: "flex-start",
    },
    verifyBadge: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: scale(8),
        paddingVertical: verticalScale(4),
        borderRadius: scale(20),
    },
    verifyTxt: {
        marginLeft: scale(4),
        fontSize: moderateScale(10),
        fontWeight: "800",
    },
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

    metaRow: {
        marginTop: verticalScale(2),
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    price: { fontSize: moderateScale(13), fontWeight: "800" },

    linkBtn: {
        flex: 1,
        height: verticalScale(20),
        borderRadius: scale(2),
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center",
        marginRight: scale(8),
    },
    linkTxt: { fontSize: moderateScale(12), fontWeight: "800" },

    primaryBtn: {
        flex: 1,
        height: verticalScale(20),
        borderRadius: scale(2),
        alignItems: "center",
        justifyContent: "center",
    },
    primaryTxt: { fontSize: moderateScale(12), fontWeight: "800" },
});
