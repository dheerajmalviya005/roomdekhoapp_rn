import React, { useRef, useState } from "react";
import {
    SafeAreaView,
    View,
    Text,
    ScrollView,
    TextInput,
    TouchableOpacity,
    Animated,
    Dimensions,
    StyleSheet,
    StatusBar,
    Image
} from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { useTheme } from "../../Constant/theme";
import frame from '../../Assets/Images/download (2).jpg'
import frame1 from '../../Assets/Images/download (1).jpg'
import frame2 from '../../Assets/Images/download.jpg'
import { useNavigation } from "@react-navigation/native";
import BellBadge from '../Notifications/BellBadge'
const BANNERS = [
    { id: "b1", title: "Early Bird Discounts", sub: "Book now & save up to 25%", img: frame },
    { id: "b2", title: "Zero Brokerage", sub: "Direct verified properties only", img: frame1 },
    { id: "b3", title: "Group Bookings", sub: "Extra benefits for 3+ friends", img: frame2 },
];


const CATEGORIES = [
    { id: "c1", icon: "home-city-outline", label: "Apartments" },
    { id: "c2", icon: "home-heart", label: "Studios" },
    { id: "c3", icon: "home-group", label: "Shared Rooms" },
    { id: "c4", icon: "shield-check", label: "Verified" },
    { id: "c5", icon: "currency-inr", label: "Budget" },
    { id: "c6", icon: "map-marker-radius-outline", label: "Near Campus" },
];

const TOOLS = [
    { id: "t1", icon: "map-outline", label: "Explore" },
    { id: "t2", icon: "account-cash-outline", label: "Offers" },
    { id: "t3", icon: "headset", label: "Support" },
    { id: "t4", icon: "file-document-edit-outline", label: "Assistance" },
];

const PROPS = [
    { id: "p1", title: "City View Residency", area: "Near ABC Univ", price: "₹11,500/mo", img: frame },
    { id: "p2", title: "Green Park Studios", area: "5 min from campus", price: "₹14,000/mo", img: frame1 },
    { id: "p3", title: "Riverside PG", area: "Downtown", price: "₹9,500/mo", img: frame2 },
];

export default function HomeScreen() {
    const { theme: T, themeName } = useTheme();
    const { width } = Dimensions.get("window");
    const gap = scale(12);
    const bannerW = width - scale(32);
    const x = useRef(new Animated.Value(0)).current;
    const navigation = useNavigation();
    const [liked, setLiked] = useState({});
    const toggleLike = (id) =>
        setLiked((prev) => ({ ...prev, [id]: !prev[id] }));



    return (
        <SafeAreaView style={{ flex: 1, }}>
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



            <View style={s.searchWrap}>
                <View style={[s.searchBox, { backgroundColor: T.surface }]}>
                    <MaterialCommunityIcons name="magnify" size={moderateScale(20)} color={T.accent} />
                    <TextInput
                        placeholder="Search by city, university or property"
                        placeholderTextColor={T.muted}
                        style={[s.searchInput, { color: T.onBackground }]}
                    />
                </View>
                <TouchableOpacity style={[s.filterBtn, { backgroundColor: T.primary }]}>
                    <MaterialCommunityIcons name="tune-variant" size={moderateScale(20)} color={T.onPrimary} />
                </TouchableOpacity>
            </View>

            <ScrollView
                contentContainerStyle={{ paddingBottom: verticalScale(24) }}
                showsVerticalScrollIndicator={false}
            >
                <View style={{ paddingHorizontal: scale(16), marginTop: verticalScale(6) }}>
                    <Animated.ScrollView
                        horizontal
                        pagingEnabled
                        showsHorizontalScrollIndicator={false}
                        snapToInterval={bannerW + gap}
                        decelerationRate="fast"
                        onScroll={Animated.event(
                            [{ nativeEvent: { contentOffset: { x } } }],
                            { useNativeDriver: false }
                        )}
                        scrollEventThrottle={16}
                    >
                        {BANNERS.map((b, i) => (
                            <View
                                key={b.id}
                                style={[
                                    s.banner,
                                    {
                                        width: bannerW,
                                        marginRight: i === BANNERS.length - 1 ? 0 : scale(12),
                                        backgroundColor: T.elevated,
                                        borderColor: T.border,
                                    },
                                ]}
                            >
                                <View style={[s.bannerBadge, { backgroundColor: T.surface, borderColor: T.border }]}>
                                    <MaterialCommunityIcons name="star-outline" size={moderateScale(14)} color={T.accent} />
                                    <Text style={[s.bannerBadgeTxt, { color: T.accent }]}>Trending</Text>
                                </View>
                                <Text style={[s.bannerTitle, { color: T.onBackground }]}>{b.title}</Text>
                                <Text style={[s.bannerSub, { color: T.accent }]}>{b.sub}</Text>
                                <TouchableOpacity style={[s.bannerCta, { backgroundColor: T.primary }]}>
                                    <Text style={[s.bannerCtaTxt, { color: T.onPrimary }]}>View details</Text>
                                    <MaterialCommunityIcons name="arrow-right" size={moderateScale(16)} color={T.onPrimary} />
                                </TouchableOpacity>
                                <Image
                                    source={b.img}
                                    style={s.bannerImg}
                                    resizeMode="cover"
                                    accessible
                                    accessibilityLabel={b.title}
                                />

                            </View>
                        ))}
                    </Animated.ScrollView>

                    <View style={s.dotsRow}>
                        {BANNERS.map((_, i) => {
                            const input = [(i - 1) * bannerW, i * bannerW, (i + 1) * bannerW];
                            const dotScale = x.interpolate({
                                inputRange: input,
                                outputRange: [1, 1.8, 1],
                                extrapolate: "clamp",
                            });
                            return (
                                <Animated.View
                                    key={i}
                                    style={[
                                        s.dot,
                                        {
                                            transform: [{ scale: dotScale }],
                                            backgroundColor: T.accent,
                                        },
                                    ]}
                                />
                            );
                        })}
                    </View>
                </View>

                <View style={s.section}>
                    <Text style={[s.sectionTitle, { color: T.onBackground }]}>Browse by category</Text>
                    <View style={s.chipsWrap}>
                        {CATEGORIES.map((c) => (
                            <TouchableOpacity key={c.id} style={[s.chip, { backgroundColor: T.ripple }]}>
                                <MaterialCommunityIcons name={c.icon} size={moderateScale(16)} color={T.onBackground} />
                                <Text style={[s.chipTxt, { color: T.chipText }]}>{c.label}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* <View style={s.toolsRow}>
                    {TOOLS.map((t) => (
                        <TouchableOpacity key={t.id} style={s.tool}>
                            <View style={[s.toolIcon, { backgroundColor: T.surface }]}>
                                <MaterialCommunityIcons name={t.icon} size={moderateScale(26)} color={T.info} />
                            </View>
                            <Text style={[s.toolTxt, { color: T.onBackground }]}>{t.label}</Text>
                        </TouchableOpacity>
                    ))}
                </View> */}

                <View style={s.section}>
                    <View style={s.secHeader}>
                        <Text style={[s.sectionTitle, { color: T.onBackground }]}>Featured properties</Text>
                        <TouchableOpacity onPress={() => navigation.navigate("FeaturedListSeeAllScreen")}>
                            <Text style={[s.link, { color: T.link }]}>See all</Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        {PROPS.map((p, i) => (
                            <View
                                key={p.id}
                                style={[
                                    s.card,
                                    {
                                        marginLeft: i === 0 ? scale(0) : 0,
                                        backgroundColor: T.elevated,
                                        borderColor: T.border,
                                    },
                                ]}
                            >
                                <View style={{ position: "relative" }}>
                                    <Image
                                        source={p.img}
                                        style={s.cardImg}
                                        resizeMode="cover"
                                        accessible
                                        accessibilityLabel={p.title}
                                    />
                                    <TouchableOpacity
                                        onPress={() => toggleLike(p.id)}
                                        activeOpacity={0.8}
                                        style={s.heartBtn}
                                        accessibilityRole="button"
                                        accessibilityLabel={liked[p.id] ? "Remove from favorites" : "Add to favorites"}
                                    >
                                        <MaterialCommunityIcons
                                            name={liked[p.id] ? "heart" : "heart-outline"}
                                            size={moderateScale(18)}
                                            color={liked[p.id] ? (T.primary || "#FF385C") : "#FFFFFF"}
                                        />
                                    </TouchableOpacity>
                                </View>
                                <View style={{ padding: scale(10) }}>
                                    <Text style={[s.cardTitle, { color: T.accent }]} numberOfLines={1}>
                                        {p.title}
                                    </Text>
                                    <Text style={[s.cardArea, { color: T.muted }]} numberOfLines={1}>
                                        {p.area}
                                    </Text>

                                    <View style={s.cardMetaRow}>
                                        <View style={[s.badge, { backgroundColor: T.success }]}>
                                            <MaterialCommunityIcons name="shield-check" size={moderateScale(12)} color={T.onPrimary} />
                                            <Text style={[s.badgeTxt, { color: T.onPrimary }]}>Verified</Text>
                                        </View>
                                        <Text style={[s.price, { color: T.onBackground }]}>{p.price}</Text>
                                    </View>

                                    <View style={s.cardActions}>
                                        <TouchableOpacity style={[s.outlineBtn, { borderColor: T.border }]} onPress={() => navigation.navigate("PropertyDetailScreen")}>
                                            <Text style={[s.outlineTxt, { color: T.onBackground }]}>Details</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity style={[s.fillBtn, { backgroundColor: T.primary }]}
                                            onPress={() =>
                                                navigation.navigate('DetailChatScreen', {
                                                    listing: {
                                                        id: p.id,
                                                        title: p.title,
                                                        area: p.area,
                                                        price: p.price,
                                                        img: p.img,
                                                        verified: true,
                                                        rating: 4.6,
                                                        distance: '500m'
                                                    },
                                                    draft: `Hi, I want to book ${p.title}.`
                                                })
                                            }
                                        >
                                            <Text style={[s.fillTxt, { color: T.onPrimary }]}>Book</Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </View>
                        ))}
                        <View style={{ width: scale(16) }} />
                    </ScrollView>
                </View>
            </ScrollView >
        </SafeAreaView >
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


    searchWrap: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: scale(16),
        marginTop: verticalScale(8),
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
    filterBtn: {
        marginLeft: scale(10),
        height: verticalScale(34),
        width: verticalScale(44),
        borderRadius: verticalScale(12),
        alignItems: "center",
        justifyContent: "center",
    },

    banner: {
        borderRadius: scale(16),
        overflow: "hidden",
        padding: scale(14),
        height: verticalScale(140),
        borderWidth: 1,
    },
    bannerBadge: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: scale(8),
        paddingVertical: verticalScale(4),
        borderRadius: scale(20),
        alignSelf: "flex-start",
        borderWidth: 1,
    },
    bannerBadgeTxt: { marginLeft: scale(6), fontSize: moderateScale(11), fontWeight: "700" },
    bannerTitle: { marginTop: verticalScale(8), fontSize: moderateScale(18), fontWeight: "800" },
    bannerSub: { marginTop: verticalScale(2), fontSize: moderateScale(12) },
    bannerCta: {
        marginTop: verticalScale(10),
        paddingHorizontal: scale(10),
        paddingVertical: verticalScale(6),
        borderRadius: scale(8),
        alignSelf: "flex-start",
        flexDirection: "row",
        alignItems: "center",
    },
    bannerCtaTxt: { fontSize: moderateScale(12), fontWeight: "700", marginRight: scale(6) },
    bannerImg: {
        position: "absolute",
        right: scale(10),
        bottom: scale(8),
        width: scale(120),
        height: verticalScale(125),
        borderRadius: scale(12),
        borderRadius: scale(10),

    },

    dotsRow: { flexDirection: "row", alignSelf: "center", marginTop: verticalScale(10) },
    dot: {
        width: scale(6),
        height: scale(6),
        borderRadius: scale(3),
        marginHorizontal: scale(4),
    },

    section: { paddingHorizontal: scale(16), marginTop: verticalScale(16) },
    sectionTitle: { fontSize: moderateScale(16), fontWeight: "800", marginBottom: verticalScale(8), },

    chipsWrap: { flexDirection: "row", flexWrap: "wrap", marginTop: verticalScale(10) },
    chip: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: scale(10),
        paddingVertical: verticalScale(8),
        borderRadius: scale(20),
        marginRight: scale(6),
        marginBottom: verticalScale(8),
    },
    chipTxt: { marginLeft: scale(6), fontSize: moderateScale(12), fontWeight: "600" },

    toolsRow: {
        marginTop: verticalScale(8),
        // paddingHorizontal: scale(16),
        flexDirection: "row",
        justifyContent: "space-between",
    },
    tool: { alignItems: "center", width: (Dimensions.get("window").width - scale(32)) / 4 },
    toolIcon: {
        width: scale(48),
        height: scale(48),
        borderRadius: scale(12),
        alignItems: "center",
        justifyContent: "center",
    },
    toolTxt: { marginTop: verticalScale(6), fontSize: moderateScale(12), fontWeight: "600" },

    secHeader: {
        marginTop: verticalScale(8),
        paddingHorizontal: scale(0),
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    link: { fontWeight: "700", fontSize: moderateScale(12) },

    card: {
        width: scale(220),
        borderRadius: scale(14),
        marginRight: scale(12),
        overflow: "hidden",
        borderWidth: 1,
    },
    cardImg: { width: "100%", height: verticalScale(110) },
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
    cardTitle: { fontWeight: "800", fontSize: moderateScale(14) },
    cardArea: { marginTop: verticalScale(2), fontSize: moderateScale(11) },
    cardMetaRow: {
        marginTop: verticalScale(8),
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    badge: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: scale(8),
        paddingVertical: verticalScale(4),
        borderRadius: scale(20),
    },
    badgeTxt: { marginLeft: scale(4), fontSize: moderateScale(10), fontWeight: "700" },
    price: { fontWeight: "800", fontSize: moderateScale(13) },
    cardActions: { flexDirection: "row", marginTop: verticalScale(10) },
    outlineBtn: {
        flex: 1,
        height: verticalScale(26),
        borderRadius: scale(8),
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center",
        marginRight: scale(8),
    },
    outlineTxt: { fontWeight: "700", fontSize: moderateScale(12) },
    fillBtn: {
        flex: 1,
        height: verticalScale(26),
        borderRadius: scale(8),
        alignItems: "center",
        justifyContent: "center",
    },
    fillTxt: { fontWeight: "800", fontSize: moderateScale(12) },

    helpCard: {
        marginHorizontal: scale(16),
        borderRadius: scale(14),
        padding: scale(14),
        borderWidth: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    helpIcon: {
        width: scale(36),
        height: scale(36),
        borderRadius: scale(10),
        alignItems: "center",
        justifyContent: "center",
    },
    helpTitle: { fontWeight: "800", fontSize: moderateScale(13) },
    helpSub: { fontSize: moderateScale(11), marginTop: verticalScale(2) },
    helpBtn: {
        paddingHorizontal: scale(12),
        paddingVertical: verticalScale(8),
        borderRadius: scale(10),
    },
    helpBtnTxt: { fontWeight: "800", fontSize: moderateScale(12) },
});
