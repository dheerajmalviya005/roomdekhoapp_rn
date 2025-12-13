import React, { useMemo, useState, useRef, useEffect } from "react";
import {
    SafeAreaView,
    View,
    Text,
    TextInput,
    TouchableOpacity,
    Image,
    StyleSheet,
    Alert,
    StatusBar,
    Dimensions,
    Animated,
    Platform,
    ScrollView,
} from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { useTheme } from "../../Constant/theme";
import frame from "../../Assets/Images/download (2).jpg";
import frame1 from "../../Assets/Images/download (1).jpg";
import frame2 from "../../Assets/Images/download.jpg";
import LinearGradient from "react-native-linear-gradient";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const TAB_BAR_SPACE = verticalScale(80);
const CARD_PADDING = scale(16);
const GAP = scale(12);
const CARD_WIDTH = (SCREEN_WIDTH - CARD_PADDING * 2 - GAP) / 2;
const CARD_IMG_HEIGHT = verticalScale(140);

const RAW_WISHLIST = [
    {
        id: "w1",
        title: "City View Residency",
        area: "Near ABC University",
        price: 11500,
        priceText: "₹11,500",
        perMonth: "/month",
        rating: 4.6,
        distance: "0.8 km",
        verified: true,
        tags: ["Apartment", "AC"],
        img: frame,
        amenities: 3,
        booked: 12,
        available: true,
    },
    {
        id: "w2",
        title: "Green Park Studios",
        area: "5 min from campus",
        price: 14000,
        priceText: "₹14,000",
        perMonth: "/month",
        rating: 4.9,
        distance: "0.5 km",
        verified: true,
        tags: ["Studio", "Furnished"],
        img: frame1,
        amenities: 4,
        booked: 8,
        available: true,
    },
    {
        id: "w3",
        title: "Riverside PG",
        area: "Downtown Location",
        price: 9500,
        priceText: "₹9,500",
        perMonth: "/month",
        rating: 4.2,
        distance: "2.2 km",
        verified: false,
        tags: ["Shared", "Food"],
        img: frame2,
        amenities: 2,
        booked: 15,
        available: true,
    },
    {
        id: "w4",
        title: "Campus Corner",
        area: "Main Street",
        price: 10500,
        priceText: "₹10,500",
        perMonth: "/month",
        rating: 4.3,
        distance: "1.1 km",
        verified: true,
        tags: ["Apartment"],
        img: frame,
        amenities: 3,
        booked: 5,
        available: false,
    },
    {
        id: "w5",
        title: "Skyline Premium",
        area: "Tech Park Area",
        price: 15000,
        priceText: "₹15,000",
        perMonth: "/month",
        rating: 4.8,
        distance: "1.7 km",
        verified: true,
        tags: ["Studio", "Premium"],
        img: frame1,
        amenities: 5,
        booked: 20,
        available: true,
    },
    {
        id: "w6",
        title: "Urban Loft",
        area: "City Center",
        price: 12500,
        priceText: "₹12,500",
        perMonth: "/month",
        rating: 4.5,
        distance: "1.3 km",
        verified: true,
        tags: ["Loft", "Modern"],
        img: frame2,
        amenities: 4,
        booked: 10,
        available: true,
    },
];

const CHIP_PRESETS = [
    { id: "all", label: "All", icon: "format-list-bulleted" },
    { id: "near", label: "Near Campus", icon: "map-marker-radius" },
    { id: "verified", label: "Verified", icon: "shield-check" },
    { id: "budget", label: "Budget", icon: "currency-inr" },
    { id: "studio", label: "Studio", icon: "home-heart" },
    { id: "available", label: "Available", icon: "check-circle" },
];

const SORT_OPTIONS = [
    { id: "recent", label: "Recently Added", icon: "clock-outline" },
    { id: "priceAsc", label: "Price: Low to High", icon: "arrow-up" },
    { id: "priceDesc", label: "Price: High to Low", icon: "arrow-down" },
    { id: "ratingDesc", label: "Highest Rated", icon: "star" },
    { id: "distance", label: "Nearest First", icon: "map-marker-distance" },
];

// Offer section data (Special Offers)
const OFFER_CARDS = [
    {
        id: "offer1",
        title: "Exam Season Offer",
        description: "Get up to ₹1,500 off on stays longer than 3 months.",
        badge: "LIMITED TIME",
        gradient: ["#FF5F6D", "#FFC371"],
        icon: "gift-outline",
    },
    {
        id: "offer2",
        title: "Group Booking Perks",
        description: "Extra discounts when you and your friends book together.",
        badge: "GROUP DEAL",
        gradient: ["#36D1DC", "#5B86E5"],
        icon: "account-group",
    },
];

// 4 Advertisement image cards for other companies
const AD_IMAGES = [
    {
        id: "ad1",
        brand: "MoveEasy Packers",
        tagline: "Safe & fast relocation for students.",
        img: frame,
        badge: "PACKERS & MOVERS",
    },
    {
        id: "ad2",
        brand: "SpeedNet Fiber",
        tagline: "High-speed WiFi for your new room.",
        img: frame1,
        badge: "WIFI & INTERNET",
    },
    {
        id: "ad3",
        brand: "RentMyDesk",
        tagline: "Study tables, chairs & more on rent.",
        img: frame2,
        badge: "FURNITURE RENTAL",
    },
    {
        id: "ad4",
        brand: "CleanNest Services",
        tagline: "Professional cleaning for hostels & flats.",
        img: frame1,
        badge: "CLEANING SERVICE",
    },
];

// "Kuch New" section items
const DISCOVER_ITEMS = [
    {
        id: "d1",
        title: "Explore New Localities",
        sub: "Try rooms a bit away from campus & save more.",
        icon: "compass-outline",
    },
    {
        id: "d2",
        title: "Verified Only Filter",
        sub: "Check only verified properties for extra safety.",
        icon: "shield-check",
    },
    {
        id: "d3",
        title: "Try Studio Rooms",
        sub: "Perfect for solo stay with more privacy.",
        icon: "home-heart",
    },
];

export default function WishlistScreen({ navigation }) {
    const { theme: T, themeName } = useTheme();
    const [query, setQuery] = useState("");
    const [activeChip, setActiveChip] = useState("all");
    const [sortBy, setSortBy] = useState("recent");
    const [items, setItems] = useState(RAW_WISHLIST);
    const [showSortOptions, setShowSortOptions] = useState(false);

    const headerAnim = useRef(new Animated.Value(0)).current;
    const searchAnim = useRef(new Animated.Value(0)).current;
    const cardsAnim = useRef(new Animated.Value(0)).current;
    const sortAnim = useRef(new Animated.Value(0)).current;
    const topBannerAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (showSortOptions) {
            const timeout = setTimeout(() => { }, 100);
            return () => clearTimeout(timeout);
        }
    }, [showSortOptions]);

    useEffect(() => {
        Animated.stagger(100, [
            Animated.spring(headerAnim, {
                toValue: 1,
                tension: 80,
                friction: 8,
                useNativeDriver: true,
            }),
            Animated.spring(topBannerAnim, {
                toValue: 1,
                tension: 80,
                friction: 10,
                useNativeDriver: true,
            }),
            Animated.spring(searchAnim, {
                toValue: 1,
                tension: 80,
                friction: 10,
                useNativeDriver: true,
            }),
            Animated.spring(cardsAnim, {
                toValue: 1,
                tension: 70,
                friction: 8,
                useNativeDriver: true,
            }),
        ]).start();
    }, []);

    useEffect(() => {
        Animated.spring(sortAnim, {
            toValue: showSortOptions ? 1 : 0,
            tension: 80,
            friction: 10,
            useNativeDriver: true,
        }).start();
    }, [showSortOptions]);

    const filteredItems = useMemo(() => {
        let list = [...items];

        if (query.trim()) {
            const searchTerm = query.toLowerCase().trim();
            list = list.filter(
                (item) =>
                    item.title.toLowerCase().includes(searchTerm) ||
                    item.area.toLowerCase().includes(searchTerm) ||
                    item.tags.some((tag) =>
                        tag.toLowerCase().includes(searchTerm)
                    )
            );
        }

        switch (activeChip) {
            case "near":
                list = list.filter((item) => parseFloat(item.distance) <= 1.5);
                break;
            case "verified":
                list = list.filter((item) => item.verified);
                break;
            case "budget":
                list = list.filter((item) => item.price <= 12000);
                break;
            case "studio":
                list = list.filter((item) =>
                    item.tags.some(
                        (tag) =>
                            tag.toLowerCase().includes("studio") ||
                            tag.toLowerCase().includes("loft")
                    )
                );
                break;
            case "available":
                list = list.filter((item) => item.available);
                break;
        }

        switch (sortBy) {
            case "priceAsc":
                list.sort((a, b) => a.price - b.price);
                break;
            case "priceDesc":
                list.sort((a, b) => b.price - a.price);
                break;
            case "ratingDesc":
                list.sort((a, b) => b.rating - a.rating);
                break;
            case "distance":
                list.sort(
                    (a, b) =>
                        parseFloat(a.distance) - parseFloat(b.distance)
                );
                break;
            default:
                break;
        }

        return list;
    }, [items, query, activeChip, sortBy]);

    // First 4 cards, then special offers, then 4 ads, then remaining + "new" section
    const firstGroup = filteredItems.slice(0, 4);
    const remainingGroup = filteredItems.slice(4);

    const removeFromWishlist = (id, title) => {
        Alert.alert("Remove Property", `Remove "${title}" from your wishlist?`, [
            { text: "Cancel", style: "cancel" },
            {
                text: "Remove",
                style: "destructive",
                onPress: () => {
                    setItems((prev) => prev.filter((item) => item.id !== id));
                },
            },
        ]);
    };

    const getSortIcon = () => {
        switch (sortBy) {
            case "priceAsc":
                return "arrow-up";
            case "priceDesc":
                return "arrow-down";
            case "ratingDesc":
                return "star";
            case "distance":
                return "map-marker-distance";
            default:
                return "clock-outline";
        }
    };

    const getSortLabel = () => {
        switch (sortBy) {
            case "priceAsc":
                return "Price: Low to High";
            case "priceDesc":
                return "Price: High to Low";
            case "ratingDesc":
                return "Highest Rated";
            case "distance":
                return "Nearest First";
            default:
                return "Recently Added";
        }
    };

    const renderHeader = () => (
        <View style={styles.headerContainer}>
            <Animated.View
                style={[
                    styles.header,
                    {
                        opacity: headerAnim,
                        transform: [
                            {
                                translateY: headerAnim.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [-50, 0],
                                }),
                            },
                        ],
                    },
                ]}
            >
                <View style={styles.headerTop}>
                    <View>
                        <Text
                            style={[
                                styles.headerTitle,
                                { color: T.onBackground },
                            ]}
                        >
                            My Wishlist
                        </Text>
                        <Text
                            style={[
                                styles.headerSubtitle,
                                { color: T.muted },
                            ]}
                        >
                            {filteredItems.length} saved properties
                        </Text>
                    </View>

                    <TouchableOpacity
                        style={[
                            styles.sortButton,
                            {
                                backgroundColor: T.elevated,
                                zIndex: 1000,
                            },
                        ]}
                        onPress={() => setShowSortOptions(!showSortOptions)}
                        activeOpacity={0.8}
                    >
                        <MaterialCommunityIcons
                            name={getSortIcon()}
                            size={moderateScale(16)}
                            color={T.primary}
                        />
                        <Text
                            style={[
                                styles.sortButtonText,
                                { color: T.onBackground },
                            ]}
                        >
                            {getSortLabel()}
                        </Text>
                        <MaterialCommunityIcons
                            name={
                                showSortOptions ? "chevron-up" : "chevron-down"
                            }
                            size={moderateScale(16)}
                            color={T.muted}
                        />
                    </TouchableOpacity>
                </View>

                {showSortOptions && (
                    <Animated.View
                        style={[
                            styles.sortOptionsContainer,
                            {
                                backgroundColor: T.elevated,
                                borderColor: T.border,
                                opacity: sortAnim,
                                transform: [
                                    {
                                        translateY: sortAnim.interpolate({
                                            inputRange: [0, 1],
                                            outputRange: [-20, 0],
                                        }),
                                    },
                                ],
                            },
                        ]}
                    >
                        <ScrollView
                            showsVerticalScrollIndicator={false}
                            style={styles.sortOptionsScroll}
                        >
                            {SORT_OPTIONS.map((option) => (
                                <TouchableOpacity
                                    key={option.id}
                                    style={[
                                        styles.sortOption,
                                        sortBy === option.id && {
                                            backgroundColor: T.ripple,
                                        },
                                    ]}
                                    onPress={() => {
                                        setSortBy(option.id);
                                        setShowSortOptions(false);
                                    }}
                                    activeOpacity={0.7}
                                >
                                    <MaterialCommunityIcons
                                        name={option.icon}
                                        size={moderateScale(16)}
                                        color={
                                            sortBy === option.id
                                                ? T.primary
                                                : T.onBackground
                                        }
                                        style={styles.sortOptionIcon}
                                    />
                                    <Text
                                        style={[
                                            styles.sortOptionText,
                                            {
                                                color:
                                                    sortBy === option.id
                                                        ? T.primary
                                                        : T.onBackground,
                                            },
                                        ]}
                                    >
                                        {option.label}
                                    </Text>
                                    {sortBy === option.id && (
                                        <MaterialCommunityIcons
                                            name="check"
                                            size={moderateScale(16)}
                                            color={T.primary}
                                        />
                                    )}
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </Animated.View>
                )}
            </Animated.View>
        </View>
    );

    // 🔹 TOP PROMO BANNER (dusre brands + promotions) 🔹
    const renderTopPromoBanner = () => (
        <Animated.View
            style={[
                styles.topBannerWrapper,
                {
                    opacity: topBannerAnim,
                    transform: [
                        {
                            translateY: topBannerAnim.interpolate({
                                inputRange: [0, 1],
                                outputRange: [-20, 0],
                            }),
                        },
                    ],
                },
            ]}
        >
            <LinearGradient
                colors={["#4F46E5", "#EC4899"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.topBanner}
            >
                <View style={styles.topBannerLeft}>
                    <View style={styles.topBannerBadge}>
                        <MaterialCommunityIcons
                            name="bullhorn-outline"
                            size={moderateScale(14)}
                            color="#000"
                        />
                        <Text style={styles.topBannerBadgeText}>
                            Partner Brands
                        </Text>
                    </View>
                    <Text style={styles.topBannerTitle}>
                        Shift hona easy,{"\n"}jab partners ho strong.
                    </Text>
                    <Text style={styles.topBannerSubtitle}>
                        Packers & movers, WiFi, furniture rental aur cleaning
                        — sab ek hi jagah discover karo.
                    </Text>

                    <TouchableOpacity
                        style={styles.topBannerCTA}
                        activeOpacity={0.9}
                        onPress={() => navigation.navigate("AdvertiseWithUsScreen")}
                    >
                        <Text style={styles.topBannerCTAText}>
                            See all partner brands
                        </Text>
                        <MaterialCommunityIcons
                            name="arrow-right"
                            size={moderateScale(14)}
                            color="#000"
                        />
                    </TouchableOpacity>
                </View>

                <View style={styles.topBannerRight}>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.topBrandScrollContent}
                    >
                        {AD_IMAGES.map((b) => (
                            <View key={b.id} style={styles.topBrandChip}>
                                <View style={styles.topBrandAvatar}>
                                    <Image
                                        source={b.img}
                                        style={styles.topBrandAvatarImg}
                                        resizeMode="cover"
                                    />
                                </View>
                                <Text
                                    style={styles.topBrandName}
                                    numberOfLines={1}
                                >
                                    {b.brand}
                                </Text>
                                <Text
                                    style={styles.topBrandTag}
                                    numberOfLines={1}
                                >
                                    {b.badge}
                                </Text>
                            </View>
                        ))}
                    </ScrollView>
                </View>
            </LinearGradient>
        </Animated.View>
    );

    const renderSearchBar = () => (
        <Animated.View
            style={[
                styles.searchContainer,
                {
                    opacity: searchAnim,
                    transform: [
                        {
                            translateY: searchAnim.interpolate({
                                inputRange: [0, 1],
                                outputRange: [-30, 0],
                            }),
                        },
                    ],
                },
            ]}
        >
            <View
                style={[
                    styles.searchWrapper,
                    {
                        backgroundColor: T.surface,
                        borderColor: T.border,
                    },
                ]}
            >
                <MaterialCommunityIcons
                    name="magnify"
                    size={moderateScale(20)}
                    color={T.muted}
                    style={styles.searchIcon}
                />
                <TextInput
                    value={query}
                    onChangeText={setQuery}
                    placeholder="Search your saved properties..."
                    placeholderTextColor={T.muted}
                    style={[styles.searchInput, { color: T.onBackground }]}
                    returnKeyType="search"
                    clearButtonMode="while-editing"
                />
                {query.length > 0 && (
                    <TouchableOpacity
                        onPress={() => setQuery("")}
                        style={styles.clearButton}
                    >
                        <MaterialCommunityIcons
                            name="close-circle"
                            size={moderateScale(18)}
                            color={T.muted}
                        />
                    </TouchableOpacity>
                )}
            </View>
        </Animated.View>
    );

    const renderChips = () => (
        <Animated.View style={styles.chipsContainer}>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipsScrollContent}
            >
                {CHIP_PRESETS.map((chipItem) => {
                    const isActive = activeChip === chipItem.id;
                    return (
                        <TouchableOpacity
                            key={chipItem.id}
                            style={[
                                styles.chip,
                                {
                                    backgroundColor: isActive
                                        ? T.primary
                                        : T.surface,
                                    borderColor: isActive
                                        ? T.primary
                                        : T.border,
                                },
                            ]}
                            onPress={() => setActiveChip(chipItem.id)}
                            activeOpacity={0.8}
                        >
                            <MaterialCommunityIcons
                                name={chipItem.icon}
                                size={moderateScale(14)}
                                color={
                                    isActive
                                        ? T.onPrimary
                                        : T.onBackground
                                }
                                style={styles.chipIcon}
                            />
                            <Text
                                style={[
                                    styles.chipText,
                                    {
                                        color: isActive
                                            ? T.onPrimary
                                            : T.onBackground,
                                    },
                                ]}
                            >
                                {chipItem.label}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>
        </Animated.View>
    );

    const renderPropertyCard = ({ item }) => {
        const cardAnimation = {
            opacity: cardsAnim,
            transform: [
                {
                    translateY: cardsAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [30, 0],
                    }),
                },
            ],
        };

        return (
            <Animated.View
                style={[styles.cardWrapper, cardAnimation]}
                key={item.id}
            >
                <TouchableOpacity
                    style={[
                        styles.card,
                        {
                            backgroundColor: T.elevated,
                            borderColor: T.border,
                            shadowColor:
                                themeName === "dark"
                                    ? "#000"
                                    : T.primary + "20",
                        },
                    ]}
                    activeOpacity={0.95}
                    onPress={() =>
                        navigation.navigate("PropertyDetail", {
                            propertyId: item.id,
                        })
                    }
                >
                    {/* Property Image with Overlays */}
                    <View style={styles.imageContainer}>
                        <Image
                            source={item.img}
                            style={styles.cardImage}
                            resizeMode="cover"
                        />

                        {/* Availability Badge */}
                        {!item.available && (
                            <View
                                style={[
                                    styles.unavailableBadge,
                                    {
                                        backgroundColor:
                                            "rgba(0,0,0,0.7)",
                                    },
                                ]}
                            >
                                <Text style={styles.unavailableText}>
                                    BOOKED
                                </Text>
                            </View>
                        )}

                        {/* Top Right - Heart Button */}
                        <TouchableOpacity
                            style={[
                                styles.heartButton,
                                { backgroundColor: "rgba(0,0,0,0.4)" },
                            ]}
                            onPress={(e) => {
                                e.stopPropagation();
                                removeFromWishlist(item.id, item.title);
                            }}
                            activeOpacity={0.8}
                        >
                            <MaterialCommunityIcons
                                name="heart"
                                size={moderateScale(18)}
                                color="#FF4757"
                            />
                        </TouchableOpacity>

                        {/* Verified Badge */}
                        {item.verified && (
                            <View
                                style={[
                                    styles.verifiedBadge,
                                    { backgroundColor: T.success },
                                ]}
                            >
                                <MaterialCommunityIcons
                                    name="shield-check"
                                    size={moderateScale(10)}
                                    color="#FFFFFF"
                                />
                                <Text style={styles.verifiedText}>
                                    Verified
                                </Text>
                            </View>
                        )}

                        {/* Bottom Gradient Overlay */}
                        <LinearGradient
                            colors={["transparent", "rgba(0,0,0,0.8)"]}
                            style={styles.imageGradient}
                        >
                            {/* Price */}
                            <View style={styles.priceContainer}>
                                <Text style={styles.priceText}>
                                    {item.priceText}
                                </Text>
                                <Text style={styles.perMonthText}>
                                    {item.perMonth}
                                </Text>
                            </View>

                            {/* Rating and Distance */}
                            <View style={styles.bottomInfo}>
                                <View style={styles.ratingContainer}>
                                    <MaterialCommunityIcons
                                        name="star"
                                        size={moderateScale(12)}
                                        color="#FFD166"
                                    />
                                    <Text style={styles.ratingText}>
                                        {item.rating}
                                    </Text>
                                </View>
                                <View style={styles.distanceContainer}>
                                    <MaterialCommunityIcons
                                        name="map-marker"
                                        size={moderateScale(12)}
                                        color="#FFFFFF"
                                    />
                                    <Text style={styles.distanceText}>
                                        {item.distance}
                                    </Text>
                                </View>
                            </View>
                        </LinearGradient>
                    </View>

                    {/* Property Details */}
                    <View style={styles.cardContent}>
                        <Text
                            style={[
                                styles.propertyTitle,
                                { color: T.onBackground },
                            ]}
                            numberOfLines={1}
                        >
                            {item.title}
                        </Text>
                        <View style={styles.locationContainer}>
                            <MaterialCommunityIcons
                                name="map-marker-outline"
                                size={moderateScale(12)}
                                color={T.muted}
                            />
                            <Text
                                style={[
                                    styles.propertyLocation,
                                    { color: T.muted },
                                ]}
                                numberOfLines={1}
                            >
                                {item.area}
                            </Text>
                        </View>

                        {/* Tags */}
                        <View style={styles.tagsContainer}>
                            {item.tags.map((tag, tagIndex) => (
                                <View
                                    key={tagIndex}
                                    style={[
                                        styles.tag,
                                        {
                                            backgroundColor: T.ripple,
                                            borderColor: T.border,
                                        },
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.tagText,
                                            { color: T.onBackground },
                                        ]}
                                    >
                                        {tag}
                                    </Text>
                                </View>
                            ))}
                        </View>

                        {/* Additional Info */}
                        <View style={styles.additionalInfo}>
                            <View style={styles.infoItem}>
                                <MaterialCommunityIcons
                                    name="home-variant"
                                    size={moderateScale(12)}
                                    color={T.primary}
                                />
                                <Text
                                    style={[
                                        styles.infoText,
                                        { color: T.onBackground },
                                    ]}
                                >
                                    {item.amenities} amenities
                                </Text>
                            </View>
                            <View style={styles.infoItem}>
                                <MaterialCommunityIcons
                                    name="account-group"
                                    size={moderateScale(12)}
                                    color={T.primary}
                                />
                                <Text
                                    style={[
                                        styles.infoText,
                                        { color: T.onBackground },
                                    ]}
                                >
                                    {item.booked} booked
                                </Text>
                            </View>
                        </View>

                        {/* Action Button */}
                        <TouchableOpacity
                            style={[
                                styles.actionButton,
                                {
                                    backgroundColor: item.available
                                        ? T.primary
                                        : T.disabled,
                                    opacity: item.available ? 1 : 0.7,
                                },
                            ]}
                            onPress={(e) => {
                                e.stopPropagation();
                                if (item.available) {
                                    navigation.navigate(
                                        "BookingScreen",
                                        { propertyId: item.id }
                                    );
                                }
                            }}
                            activeOpacity={0.9}
                            disabled={!item.available}
                        >
                            <Text
                                style={[
                                    styles.actionButtonText,
                                    {
                                        color: item.available
                                            ? T.onPrimary
                                            : T.onBackground,
                                    },
                                ]}
                            >
                                {item.available ? "Book Now" : "Booked"}
                            </Text>
                            {item.available && (
                                <MaterialCommunityIcons
                                    name="arrow-right"
                                    size={moderateScale(14)}
                                    color={T.onPrimary}
                                    style={styles.actionButtonIcon}
                                />
                            )}
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </Animated.View>
        );
    };

    // 2-column grid renderer (for first 4 & remaining)
    const renderGrid = (data) => {
        const rows = [];
        for (let i = 0; i < data.length; i += 2) {
            const first = data[i];
            const second = data[i + 1];
            rows.push(
                <View
                    style={styles.columnWrapper}
                    key={`row-${first?.id || i}`}
                >
                    {first && renderPropertyCard({ item: first })}
                    {second ? (
                        renderPropertyCard({ item: second })
                    ) : (
                        <View style={[styles.cardWrapper, { opacity: 0 }]} />
                    )}
                </View>
            );
        }
        return rows;
    };

    const renderOfferSection = () => (
        <View style={styles.sectionBlock}>
            <View style={styles.sectionHeaderRow}>
                <View>
                    <Text style={[styles.sectionTitle, { color: T.onBackground }]}>
                        Special Offers
                    </Text>
                    <Text
                        style={[
                            styles.sectionSubtitle,
                            { color: T.muted },
                        ]}
                    >
                        Extra benefits on your favourite stays
                    </Text>
                </View>
            </View>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.offerScrollContent}
            >
                {OFFER_CARDS.map((offer) => (
                    <LinearGradient
                        key={offer.id}
                        colors={offer.gradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.offerCard}
                    >
                        <View style={styles.offerBadge}>
                            <MaterialCommunityIcons
                                name={offer.icon}
                                size={moderateScale(12)}
                                color="#FFFFFF"
                            />
                            <Text style={styles.offerBadgeText}>
                                {offer.badge}
                            </Text>
                        </View>
                        <Text style={styles.offerTitle}>
                            {offer.title}
                        </Text>
                        <Text style={styles.offerDescription}>
                            {offer.description}
                        </Text>
                        <TouchableOpacity
                            style={styles.offerButton}
                            activeOpacity={0.8}
                            onPress={() =>
                                navigation.navigate("OffersScreen")
                            }
                        >
                            <Text style={styles.offerButtonText}>
                                View Details
                            </Text>
                            <MaterialCommunityIcons
                                name="arrow-right"
                                size={moderateScale(14)}
                                color="#000"
                            />
                        </TouchableOpacity>
                    </LinearGradient>
                ))}
            </ScrollView>
        </View>
    );

    const renderAdsSection = () => (
        <View style={styles.sectionBlock}>
            <View style={styles.sectionHeaderRow}>
                <View>
                    <Text
                        style={[
                            styles.sectionTitle,
                            { color: T.onBackground },
                        ]}
                    >
                        Sponsored Services
                    </Text>
                    <Text
                        style={[
                            styles.sectionSubtitle,
                            { color: T.muted },
                        ]}
                    >
                        Helpful services for shifting & setup
                    </Text>
                </View>
            </View>

            <View style={styles.adsGrid}>
                {AD_IMAGES.map((ad) => (
                    <TouchableOpacity
                        key={ad.id}
                        activeOpacity={0.9}
                        style={[
                            styles.adCard,
                            { backgroundColor: T.elevated },
                        ]}
                        onPress={() =>
                            navigation.navigate("AdvertiseWithUsScreen")
                        }
                    >
                        <Image
                            source={ad.img}
                            style={styles.adImage}
                            resizeMode="cover"
                        />
                        <LinearGradient
                            colors={["transparent", "rgba(0,0,0,0.85)"]}
                            style={styles.adOverlay}
                        >
                            <View style={styles.adBadge}>
                                <Text style={styles.adBadgeText}>
                                    {ad.badge}
                                </Text>
                            </View>
                            <Text style={styles.adBrand}>
                                {ad.brand}
                            </Text>
                            <Text
                                style={styles.adTagline}
                                numberOfLines={2}
                            >
                                {ad.tagline}
                            </Text>
                        </LinearGradient>
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );

    const renderDiscoverSection = () => (
        <View style={styles.sectionBlock}>
            <View style={styles.sectionHeaderRow}>
                <View>
                    <Text
                        style={[
                            styles.sectionTitle,
                            { color: T.onBackground },
                        ]}
                    >
                        Discover Something New
                    </Text>
                    <Text
                        style={[
                            styles.sectionSubtitle,
                            { color: T.muted },
                        ]}
                    >
                        Ideas to improve your stay & save more
                    </Text>
                </View>
            </View>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.discoverScrollContent}
            >
                {DISCOVER_ITEMS.map((item) => (
                    <View
                        key={item.id}
                        style={[
                            styles.discoverCard,
                            { backgroundColor: T.elevated },
                        ]}
                    >
                        <View style={styles.discoverIconWrapper}>
                            <MaterialCommunityIcons
                                name={item.icon}
                                size={moderateScale(20)}
                                color="#FFFFFF"
                            />
                        </View>
                        <Text
                            style={[
                                styles.discoverTitle,
                                { color: T.onBackground },
                            ]}
                            numberOfLines={2}
                        >
                            {item.title}
                        </Text>
                        <Text
                            style={[
                                styles.discoverSubtitle,
                                { color: T.muted },
                            ]}
                            numberOfLines={3}
                        >
                            {item.sub}
                        </Text>
                    </View>
                ))}
            </ScrollView>
        </View>
    );

    const renderEmptyState = () => (
        <Animated.View
            style={[
                styles.emptyContainer,
                {
                    opacity: cardsAnim,
                    transform: [
                        {
                            translateY: cardsAnim.interpolate({
                                inputRange: [0, 1],
                                outputRange: [30, 0],
                            }),
                        },
                    ],
                },
            ]}
        >
            <View
                style={[
                    styles.emptyIllustration,
                    { backgroundColor: T.elevated },
                ]}
            >
                <MaterialCommunityIcons
                    name="heart-outline"
                    size={moderateScale(48)}
                    color={T.muted}
                />
            </View>
            <Text
                style={[
                    styles.emptyTitle,
                    { color: T.onBackground },
                ]}
            >
                No saved properties yet
            </Text>
            <Text
                style={[
                    styles.emptySubtitle,
                    { color: T.muted },
                ]}
            >
                Start building your wishlist by tapping the heart icon on
                properties you like
            </Text>
            <TouchableOpacity
                style={[
                    styles.exploreButton,
                    { backgroundColor: T.primary },
                ]}
                onPress={() => navigation.navigate("Home")}
                activeOpacity={0.9}
            >
                <Text
                    style={[
                        styles.exploreButtonText,
                        { color: T.onPrimary },
                    ]}
                >
                    Explore Properties
                </Text>
            </TouchableOpacity>
        </Animated.View>
    );

    return (
        <SafeAreaView
            style={[styles.container, { backgroundColor: T.background }]}
        >
            <StatusBar
                barStyle={
                    themeName === "dark" ? "light-content" : "dark-content"
                }
                backgroundColor={T.background}
            />

            {/* Header agar upar fix rakhna hai to yaha hi rehne do */}
            {renderHeader()}

            {filteredItems.length === 0 ? (
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.listContent}
                >
                    {renderSearchBar()}
                    {renderChips()}
                    {renderTopPromoBanner()}

                    {renderEmptyState()}

                    <View style={{ height: TAB_BAR_SPACE }} />
                </ScrollView>
            ) : (
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.listContent}
                >
                    {renderSearchBar()}
                    {renderChips()}

                    {renderTopPromoBanner()}

                    {firstGroup.length > 0 && renderGrid(firstGroup)}

                    {renderOfferSection()}

                    {renderAdsSection()}

                    {renderDiscoverSection()}

                    {remainingGroup.length > 0 && (
                        <View style={styles.sectionBlock}>
                            <View style={styles.sectionHeaderRow}>
                                <View>
                                    <Text
                                        style={[
                                            styles.sectionTitle,
                                            { color: T.onBackground },
                                        ]}
                                    >
                                        More from your Wishlist
                                    </Text>
                                    <Text
                                        style={[
                                            styles.sectionSubtitle,
                                            { color: T.muted },
                                        ]}
                                    >
                                        Continue exploring your saved rooms
                                    </Text>
                                </View>
                            </View>
                            {renderGrid(remainingGroup)}
                        </View>
                    )}

                    <View style={{ height: TAB_BAR_SPACE }} />
                </ScrollView>
            )}
        </SafeAreaView>
    );

}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: verticalScale(16),
    },
    headerContainer: {
        position: "relative",
        zIndex: 1000,
    },
    header: {
        paddingHorizontal: CARD_PADDING,
        paddingTop: verticalScale(16),
        paddingBottom: verticalScale(8),
        backgroundColor: "transparent",
        position: "relative",
    },
    headerTop: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: verticalScale(8),
    },
    headerTitle: {
        fontSize: moderateScale(24),
        fontWeight: "800",
        marginBottom: verticalScale(2),
    },
    headerSubtitle: {
        fontSize: moderateScale(12),
        fontWeight: "500",
        opacity: 0.8,
    },
    sortButton: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: scale(12),
        paddingVertical: verticalScale(8),
        borderRadius: scale(12),
        gap: scale(6),
        ...Platform.select({
            ios: {
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 4,
            },
            android: {
                elevation: 3,
            },
        }),
    },
    sortButtonText: {
        fontSize: moderateScale(12),
        fontWeight: "600",
        marginHorizontal: scale(4),
    },
    sortOptionsContainer: {
        position: "absolute",
        top: verticalScale(55),
        right: CARD_PADDING,
        width: scale(180),
        borderRadius: scale(12),
        borderWidth: 1,
        overflow: "hidden",
        maxHeight: verticalScale(200),
        zIndex: 1001,
        ...Platform.select({
            ios: {
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.15,
                shadowRadius: 8,
            },
            android: {
                elevation: 8,
            },
        }),
    },
    sortOptionsScroll: {
        paddingVertical: verticalScale(4),
    },
    sortOption: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: scale(12),
        paddingVertical: verticalScale(12),
        gap: scale(8),
    },
    sortOptionIcon: {
        width: scale(20),
    },
    sortOptionText: {
        flex: 1,
        fontSize: moderateScale(13),
        fontWeight: "500",
    },
    searchContainer: {
        marginBottom: verticalScale(12),
        zIndex: 10,
    },
    searchWrapper: {
        flexDirection: "row",
        alignItems: "center",
        borderRadius: scale(12),
        borderWidth: 1,
        paddingHorizontal: scale(12),
        paddingVertical: verticalScale(10),
        gap: scale(10),
        ...Platform.select({
            ios: {
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.05,
                shadowRadius: 4,
            },
            android: {
                elevation: 2,
            },
        }),
    },
    searchIcon: {
        opacity: 0.7,
    },
    searchInput: {
        flex: 1,
        fontSize: moderateScale(14),
        paddingVertical: 0,
        fontWeight: "500",
        includeFontPadding: false,
    },
    clearButton: {
        padding: scale(4),
    },
    chipsContainer: {
        marginBottom: verticalScale(16),
        zIndex: 5,
    },
    chipsScrollContent: {
        gap: scale(8),
    },
    chip: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: scale(14),
        paddingVertical: verticalScale(8),
        borderRadius: scale(20),
        borderWidth: 1,
        gap: scale(6),
        ...Platform.select({
            ios: {
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.05,
                shadowRadius: 2,
            },
            android: {
                elevation: 1,
            },
        }),
    },
    chipIcon: {
        marginRight: scale(2),
    },
    chipText: {
        fontSize: moderateScale(12),
        fontWeight: "600",
    },
    listContent: {
        paddingHorizontal: CARD_PADDING,
        paddingBottom: verticalScale(20),
        zIndex: 1,
    },
    columnWrapper: {
        justifyContent: "space-between",
        marginBottom: GAP,
        flexDirection: "row",
    },
    cardWrapper: {
        width: CARD_WIDTH,
    },
    card: {
        borderRadius: scale(16),
        borderWidth: 1,
        overflow: "hidden",
        ...Platform.select({
            ios: {
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.1,
                shadowRadius: 8,
            },
            android: {
                elevation: 6,
            },
        }),
    },
    imageContainer: {
        height: CARD_IMG_HEIGHT,
        position: "relative",
    },
    cardImage: {
        width: "100%",
        height: "100%",
    },
    unavailableBadge: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        alignItems: "center",
        justifyContent: "center",
    },
    unavailableText: {
        color: "#FFFFFF",
        fontSize: moderateScale(14),
        fontWeight: "800",
        letterSpacing: 1,
    },
    heartButton: {
        position: "absolute",
        top: scale(8),
        right: scale(8),
        width: scale(32),
        height: scale(32),
        borderRadius: scale(16),
        alignItems: "center",
        justifyContent: "center",
        ...Platform.select({
            ios: {
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.3,
                shadowRadius: 4,
            },
            android: {
                elevation: 4,
            },
        }),
    },
    verifiedBadge: {
        position: "absolute",
        top: scale(8),
        left: scale(8),
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: scale(8),
        paddingVertical: verticalScale(4),
        borderRadius: scale(12),
        gap: scale(4),
        ...Platform.select({
            ios: {
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.2,
                shadowRadius: 3,
            },
            android: {
                elevation: 3,
            },
        }),
    },
    verifiedText: {
        color: "#FFFFFF",
        fontSize: moderateScale(10),
        fontWeight: "800",
    },
    imageGradient: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        paddingHorizontal: scale(12),
        paddingVertical: verticalScale(8),
    },
    priceContainer: {
        flexDirection: "row",
        alignItems: "baseline",
        marginBottom: verticalScale(4),
    },
    priceText: {
        color: "#FFFFFF",
        fontSize: moderateScale(16),
        fontWeight: "800",
        marginRight: scale(2),
    },
    perMonthText: {
        color: "rgba(255,255,255,0.9)",
        fontSize: moderateScale(10),
        fontWeight: "600",
    },
    bottomInfo: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    ratingContainer: {
        flexDirection: "row",
        alignItems: "center",
        gap: scale(4),
    },
    ratingText: {
        color: "#FFFFFF",
        fontSize: moderateScale(12),
        fontWeight: "800",
    },
    distanceContainer: {
        flexDirection: "row",
        alignItems: "center",
        gap: scale(4),
    },
    distanceText: {
        color: "#FFFFFF",
        fontSize: moderateScale(12),
        fontWeight: "700",
    },
    cardContent: {
        padding: scale(12),
    },
    propertyTitle: {
        fontSize: moderateScale(14),
        fontWeight: "800",
        marginBottom: verticalScale(2),
    },
    locationContainer: {
        flexDirection: "row",
        alignItems: "center",
        gap: scale(4),
        marginBottom: verticalScale(8),
    },
    propertyLocation: {
        fontSize: moderateScale(11),
        fontWeight: "500",
        flex: 1,
    },
    tagsContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: scale(4),
        marginBottom: verticalScale(8),
    },
    tag: {
        paddingHorizontal: scale(8),
        paddingVertical: verticalScale(4),
        borderRadius: scale(12),
        borderWidth: 1,
    },
    tagText: {
        fontSize: moderateScale(10),
        fontWeight: "600",
    },
    additionalInfo: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: verticalScale(10),
    },
    infoItem: {
        flexDirection: "row",
        alignItems: "center",
        gap: scale(4),
    },
    infoText: {
        fontSize: moderateScale(10),
        fontWeight: "500",
    },
    actionButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: verticalScale(8),
        borderRadius: scale(10),
        gap: scale(6),
        ...Platform.select({
            ios: {
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.2,
                shadowRadius: 4,
            },
            android: {
                elevation: 3,
            },
        }),
    },
    actionButtonText: {
        fontSize: moderateScale(12),
        fontWeight: "800",
    },
    actionButtonIcon: {
        marginTop: scale(1),
    },
    emptyContainer: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: scale(40),
        marginTop: verticalScale(60),
    },
    emptyIllustration: {
        width: scale(100),
        height: scale(100),
        borderRadius: scale(20),
        alignItems: "center",
        justifyContent: "center",
        marginBottom: verticalScale(20),
        ...Platform.select({
            ios: {
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.1,
                shadowRadius: 8,
            },
            android: {
                elevation: 4,
            },
        }),
    },
    emptyTitle: {
        fontSize: moderateScale(18),
        fontWeight: "800",
        marginBottom: verticalScale(8),
        textAlign: "center",
    },
    emptySubtitle: {
        fontSize: moderateScale(14),
        textAlign: "center",
        marginBottom: verticalScale(24),
        lineHeight: moderateScale(20),
        opacity: 0.8,
    },
    exploreButton: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: scale(20),
        paddingVertical: verticalScale(12),
        borderRadius: scale(12),
        gap: scale(6),
        ...Platform.select({
            ios: {
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.15,
                shadowRadius: 8,
            },
            android: {
                elevation: 6,
            },
        }),
    },
    exploreButtonText: {
        fontSize: moderateScale(14),
        fontWeight: "800",
    },

    // 🔹 Top promo banner styles 🔹
    topBannerWrapper: {
        marginBottom: verticalScale(12),
    },
    topBanner: {
        borderRadius: scale(18),
        padding: scale(14),
        flexDirection: "row",
        overflow: "hidden",
        ...Platform.select({
            ios: {
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.18,
                shadowRadius: 10,
            },
            android: {
                elevation: 6,
            },
        }),
    },
    topBannerLeft: {
        flex: 1.3,
        paddingRight: scale(8),
    },
    topBannerRight: {
        flex: 1,
        alignItems: "flex-end",
        justifyContent: "center",
    },
    topBannerBadge: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FACC15",
        paddingHorizontal: scale(10),
        paddingVertical: verticalScale(4),
        borderRadius: scale(20),
        alignSelf: "flex-start",
        marginBottom: verticalScale(6),
        gap: scale(6),
    },
    topBannerBadgeText: {
        fontSize: moderateScale(10),
        fontWeight: "800",
        color: "#000",
    },
    topBannerTitle: {
        color: "#FFFFFF",
        fontSize: moderateScale(16),
        fontWeight: "900",
        marginBottom: verticalScale(4),
        lineHeight: moderateScale(20),
    },
    topBannerSubtitle: {
        color: "rgba(255,255,255,0.92)",
        fontSize: moderateScale(11),
        marginBottom: verticalScale(10),
    },
    topBannerCTA: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        backgroundColor: "#FFFFFF",
        paddingHorizontal: scale(12),
        paddingVertical: verticalScale(6),
        borderRadius: scale(20),
        gap: scale(6),
    },
    topBannerCTAText: {
        fontSize: moderateScale(11),
        fontWeight: "800",
        color: "#000",
    },
    topBrandScrollContent: {
        alignItems: "center",
    },
    topBrandChip: {
        width: scale(90),
        marginLeft: scale(8),
        padding: scale(6),
        borderRadius: scale(12),
        backgroundColor: "rgba(15,23,42,0.65)",
        alignItems: "center",
    },
    topBrandAvatar: {
        width: scale(40),
        height: scale(40),
        borderRadius: scale(20),
        overflow: "hidden",
        marginBottom: verticalScale(4),
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.5)",
    },
    topBrandAvatarImg: {
        width: "100%",
        height: "100%",
    },
    topBrandName: {
        color: "#FFFFFF",
        fontSize: moderateScale(10),
        fontWeight: "700",
        textAlign: "center",
    },
    topBrandTag: {
        color: "rgba(255,255,255,0.8)",
        fontSize: moderateScale(8),
        marginTop: verticalScale(2),
        textAlign: "center",
    },

    // Extra sections
    sectionBlock: {
        marginTop: verticalScale(20),
    },
    sectionHeaderRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: verticalScale(10),
    },
    sectionTitle: {
        fontSize: moderateScale(18),
        fontWeight: "800",
    },
    sectionSubtitle: {
        fontSize: moderateScale(12),
        marginTop: verticalScale(2),
    },

    // Offer section styles
    offerScrollContent: {
        paddingRight: CARD_PADDING,
    },
    offerCard: {
        width: SCREEN_WIDTH * 0.7,
        borderRadius: scale(18),
        padding: scale(14),
        marginRight: scale(12),
        overflow: "hidden",
        ...Platform.select({
            ios: {
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.15,
                shadowRadius: 8,
            },
            android: {
                elevation: 6,
            },
        }),
    },
    offerBadge: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        backgroundColor: "rgba(0,0,0,0.25)",
        paddingHorizontal: scale(8),
        paddingVertical: verticalScale(4),
        borderRadius: scale(14),
        marginBottom: verticalScale(10),
        gap: scale(4),
    },
    offerBadgeText: {
        color: "#FFFFFF",
        fontSize: moderateScale(10),
        fontWeight: "800",
    },
    offerTitle: {
        color: "#FFFFFF",
        fontSize: moderateScale(16),
        fontWeight: "900",
        marginBottom: verticalScale(6),
    },
    offerDescription: {
        color: "rgba(255,255,255,0.92)",
        fontSize: moderateScale(12),
        marginBottom: verticalScale(12),
    },
    offerButton: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        paddingHorizontal: scale(12),
        paddingVertical: verticalScale(6),
        borderRadius: scale(14),
        backgroundColor: "#FFFFFF",
    },
    offerButtonText: {
        fontSize: moderateScale(12),
        fontWeight: "800",
        color: "#000",
        marginRight: scale(6),
    },

    // Ads section
    adsGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
    },
    adCard: {
        width: CARD_WIDTH,
        height: verticalScale(140),
        borderRadius: scale(16),
        marginBottom: GAP,
        overflow: "hidden",
        ...Platform.select({
            ios: {
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.12,
                shadowRadius: 8,
            },
            android: {
                elevation: 5,
            },
        }),
    },
    adImage: {
        width: "100%",
        height: "100%",
    },
    adOverlay: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        paddingHorizontal: scale(8),
        paddingVertical: verticalScale(8),
    },
    adBadge: {
        alignSelf: "flex-start",
        paddingHorizontal: scale(6),
        paddingVertical: verticalScale(2),
        borderRadius: scale(10),
        backgroundColor: "rgba(0,0,0,0.6)",
        marginBottom: verticalScale(4),
    },
    adBadgeText: {
        color: "#FFFFFF",
        fontSize: moderateScale(8),
        fontWeight: "800",
        letterSpacing: 0.5,
    },
    adBrand: {
        color: "#FFFFFF",
        fontSize: moderateScale(12),
        fontWeight: "800",
    },
    adTagline: {
        color: "rgba(255,255,255,0.9)",
        fontSize: moderateScale(10),
        marginTop: verticalScale(2),
    },

    // Discover section
    discoverScrollContent: {
        paddingRight: CARD_PADDING,
    },
    discoverCard: {
        width: SCREEN_WIDTH * 0.55,
        borderRadius: scale(16),
        padding: scale(12),
        marginRight: scale(12),
        ...Platform.select({
            ios: {
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.08,
                shadowRadius: 6,
            },
            android: {
                elevation: 4,
            },
        }),
    },
    discoverIconWrapper: {
        width: scale(32),
        height: scale(32),
        borderRadius: scale(16),
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#3B82F6",
        marginBottom: verticalScale(8),
    },
    discoverTitle: {
        fontSize: moderateScale(13),
        fontWeight: "800",
        marginBottom: verticalScale(4),
    },
    discoverSubtitle: {
        fontSize: moderateScale(11),
        lineHeight: moderateScale(16),
    },
});
