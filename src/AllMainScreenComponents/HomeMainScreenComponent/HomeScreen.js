import React, { useRef, useState, useEffect } from "react";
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
    Image,
} from "react-native";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { useTheme } from "../../Constant/theme";
import frame from "../../Assets/Images/download (2).jpg";
import frame1 from "../../Assets/Images/download (1).jpg";
import frame2 from "../../Assets/Images/download.jpg";
import { useNavigation } from "@react-navigation/native";
import BellBadge from "../Notifications/BellBadge";
import LinearGradient from "react-native-linear-gradient";

const { width, height } = Dimensions.get("window");

// Manual scaling functions
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (height / 667) * size;
const moderateScale = (size, factor = 0.5) =>
    size + (scale(size) - size) * factor;

const TAB_BAR_SPACE = verticalScale(80);

const BANNERS = [
    {
        id: "b1",
        title: "Early Bird Discounts",
        sub: "Book now & save up to 25%",
        img: frame,
        gradient: ["#FF6B6B", "#FF8E53"],
    },
    {
        id: "b2",
        title: "Zero Brokerage",
        sub: "Direct verified properties only",
        img: frame1,
        gradient: ["#4ECDC4", "#44A08D"],
    },
    {
        id: "b3",
        title: "Group Bookings",
        sub: "Extra benefits for 3+ friends",
        img: frame2,
        gradient: ["#8E2DE2", "#4A00E0"],
    },
];

const POSTERS = [
    {
        id: "ad1",
        title: "Pre-Book Exclusive",
        description: "Get ₹2000 Cashback + Free Relocation",
        code: "STU2000",
        gradient: ["#FF0080", "#FF8C00"],
        icon: "gift-outline",
        timeLeft: "2 days left",
        bgImage: frame,
        discount: "20% OFF",
    },
    {
        id: "ad2",
        title: "Refer & Earn",
        description: "Refer friends and earn up to ₹5000",
        code: "REFER500",
        gradient: ["#00B4DB", "#0083B0"],
        icon: "account-group",
        timeLeft: "Limited time",
        bgImage: frame1,
        reward: "₹5000",
    },
    {
        id: "ad3",
        title: "Festival Special",
        description: "Diwali Dhamaka - No Security Deposit",
        code: "DIWALI23",
        gradient: ["#7F00FF", "#E100FF"],
        icon: "festival",
        timeLeft: "1 week left",
        bgImage: frame2,
        offer: "No Deposit",
    },
];

const CATEGORIES = [
    { id: "c1", icon: "home-city-outline", label: "Apartments", color: "#FF6B6B" },
    { id: "c2", icon: "home-heart", label: "Studios", color: "#4ECDC4" },
    { id: "c3", icon: "home-group", label: "Shared Rooms", color: "#8E2DE2" },
    { id: "c4", icon: "shield-check", label: "Verified", color: "#FFD166" },
    { id: "c5", icon: "currency-inr", label: "Budget", color: "#06D6A0" },
    { id: "c6", icon: "map-marker-radius-outline", label: "Near Campus", color: "#118AB2" },
];

const PROPERTIES = [
    {
        id: "p1",
        title: "City View Residency",
        area: "Near ABC University",
        price: "₹11,500/mo",
        rating: 4.8,
        distance: "1.2 km",
        img: frame,
        features: ["AC", "WiFi", "Laundry"],
    },
    {
        id: "p2",
        title: "Green Park Studios",
        area: "5 min from campus",
        price: "₹14,000/mo",
        rating: 4.6,
        distance: "800 m",
        img: frame1,
        features: ["Furnished", "Gym", "Parking"],
    },
    {
        id: "p3",
        title: "Riverside PG",
        area: "Downtown Location",
        price: "₹9,500/mo",
        rating: 4.4,
        distance: "2.1 km",
        img: frame2,
        features: ["Food", "Security", "Cleaning"],
    },
    {
        id: "p4",
        title: "Campus Heights",
        area: "Walking distance to college",
        price: "₹12,800/mo",
        rating: 4.9,
        distance: "500 m",
        img: frame,
        features: ["Study Room", "Cafeteria", "24/7 Power"],
    },
];

export default function HomeScreen() {
    const { theme: T, themeName } = useTheme();
    const navigation = useNavigation();

    // Animation values
    const scrollX = useRef(new Animated.Value(0)).current;
    const posterScrollX = useRef(new Animated.Value(0)).current;
    const headerAnim = useRef(new Animated.Value(0)).current;
    const searchAnim = useRef(new Animated.Value(0)).current;
    const categoryAnim = useRef(new Animated.Value(0)).current;
    const posterAnim = useRef(new Animated.Value(0)).current;
    const cardAnim = useRef(new Animated.Value(0)).current;

    const [liked, setLiked] = useState({});
    const [activeCategory, setActiveCategory] = useState("c1");
    const [searchFocused, setSearchFocused] = useState(false);
    const [hasFilters, setHasFilters] = useState(false);
    const [copiedCode, setCopiedCode] = useState(null);

    // Top 3 & remaining properties
    const topProperties = PROPERTIES.slice(0, 3);
    const remainingProperties = PROPERTIES.slice(3);

    useEffect(() => {
        const animations = [
            Animated.spring(headerAnim, {
                toValue: 1,
                tension: 80,
                friction: 8,
                useNativeDriver: true,
            }),
            Animated.spring(searchAnim, {
                toValue: 1,
                tension: 80,
                friction: 10,
                delay: 100,
                useNativeDriver: true,
            }),
            Animated.spring(categoryAnim, {
                toValue: 1,
                tension: 70,
                friction: 8,
                delay: 200,
                useNativeDriver: true,
            }),
            Animated.spring(posterAnim, {
                toValue: 1,
                tension: 75,
                friction: 9,
                delay: 300,
                useNativeDriver: true,
            }),
            Animated.spring(cardAnim, {
                toValue: 1,
                tension: 60,
                friction: 7,
                delay: 400,
                useNativeDriver: true,
            }),
        ];

        Animated.stagger(50, animations).start();
    }, []);

    const toggleLike = (id) => {
        setLiked((prev) => ({
            ...prev,
            [id]: !prev[id],
        }));
    };

    const handleCategoryPress = (id) => {
        setActiveCategory(id);
    };

    const copyCouponCode = (code) => {
        setCopiedCode(code);
        // Clipboard.setString(code); // add RN Clipboard here if needed

        setTimeout(() => {
            setCopiedCode(null);
        }, 2000);
    };

    const renderBannerDots = () => {
        return (
            <View style={styles.dotsContainer}>
                {BANNERS.map((_, i) => {
                    const dotWidth = scrollX.interpolate({
                        inputRange: [(i - 1) * width, i * width, (i + 1) * width],
                        outputRange: [8, 20, 8],
                        extrapolate: "clamp",
                    });

                    const dotOpacity = scrollX.interpolate({
                        inputRange: [(i - 1) * width, i * width, (i + 1) * width],
                        outputRange: [0.3, 1, 0.3],
                        extrapolate: "clamp",
                    });

                    return (
                        <Animated.View
                            key={i.toString()}
                            style={[
                                styles.dot,
                                {
                                    width: dotWidth,
                                    opacity: dotOpacity,
                                    backgroundColor: T.primary,
                                },
                            ]}
                        />
                    );
                })}
            </View>
        );
    };

    const renderPosterDots = () => {
        return (
            <View style={styles.posterDotsContainer}>
                {POSTERS.map((_, i) => {
                    const dotWidth = posterScrollX.interpolate({
                        inputRange: [
                            (i - 1) * (width - scale(80)),
                            i * (width - scale(80)),
                            (i + 1) * (width - scale(80)),
                        ],
                        outputRange: [6, 16, 6],
                        extrapolate: "clamp",
                    });

                    return (
                        <Animated.View
                            key={i.toString()}
                            style={[
                                styles.posterDot,
                                {
                                    width: dotWidth,
                                    backgroundColor: T.primary,
                                },
                            ]}
                        />
                    );
                })}
            </View>
        );
    };

    const renderPropertyCard = (property) => (
        <TouchableOpacity
            key={property.id}
            style={[
                styles.propertyCard,
                { backgroundColor: T.elevated, borderColor: T.border },
            ]}
            activeOpacity={0.9}
            onPress={() => navigation.navigate("PropertyDetailScreen")}
        >
            {/* Property Image with Overlay */}
            <View style={styles.propertyImageContainer}>
                <Image
                    source={property.img}
                    style={styles.propertyImage}
                    resizeMode="cover"
                />
                <LinearGradient
                    colors={["transparent", "rgba(0,0,0,0.7)"]}
                    style={styles.imageGradient}
                />

                {/* Price Tag */}
                <View style={styles.priceTag}>
                    <Text style={styles.priceText}>{property.price}</Text>
                </View>

                {/* Like Button */}
                <TouchableOpacity
                    style={styles.likeButton}
                    onPress={() => toggleLike(property.id)}
                    activeOpacity={0.8}
                >
                    <MaterialCommunityIcons
                        name={liked[property.id] ? "heart" : "heart-outline"}
                        size={moderateScale(22)}
                        color={liked[property.id] ? "#FF4757" : "#FFFFFF"}
                    />
                </TouchableOpacity>

                {/* Rating Badge */}
                <View style={styles.ratingBadge}>
                    <MaterialCommunityIcons
                        name="star"
                        size={moderateScale(12)}
                        color="#FFD700"
                    />
                    <Text style={styles.ratingText}>{property.rating}</Text>
                </View>
            </View>

            {/* Property Details */}
            <View style={styles.propertyDetails}>
                <View>
                    <Text style={[styles.propertyTitle, { color: T.onBackground }]}>
                        {property.title}
                    </Text>
                    <View style={styles.propertyMeta}>
                        <MaterialCommunityIcons
                            name="map-marker-outline"
                            size={moderateScale(12)}
                            color={T.muted}
                        />
                        <Text style={[styles.propertyLocation, { color: T.muted }]}>
                            {property.area} • {property.distance}
                        </Text>
                    </View>
                </View>

                {/* Features */}
                <View style={styles.featuresContainer}>
                    {property.features.map((feature, i) => (
                        <View
                            key={i}
                            style={[styles.featureBadge, { backgroundColor: T.ripple }]}
                        >
                            <Text style={[styles.featureText, { color: T.onBackground }]}>
                                {feature}
                            </Text>
                        </View>
                    ))}
                </View>

                {/* Action Buttons */}
                <View style={styles.propertyActions}>
                    <TouchableOpacity
                        style={[styles.detailsButton, { borderColor: T.border }]}
                        onPress={() => navigation.navigate("PropertyDetailScreen")}
                    >
                        <Text style={[styles.detailsButtonText, { color: T.onBackground }]}>
                            View Details
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.bookButton, { backgroundColor: T.primary }]}
                        onPress={() =>
                            navigation.navigate("DetailChatScreen", {
                                listing: property,
                                draft: `Hi, I'm interested in ${property.title}.`,
                            })
                        }
                    >
                        <Text style={[styles.bookButtonText, { color: T.onPrimary }]}>
                            Book Now
                        </Text>
                        <MaterialCommunityIcons
                            name="arrow-right"
                            size={moderateScale(16)}
                            color={T.onPrimary}
                        />
                    </TouchableOpacity>
                </View>
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: T.background }]}>
            <StatusBar
                barStyle={themeName === "dark" ? "light-content" : "dark-content"}
                backgroundColor={T.background}
                translucent={false}
            />

            {/* Header */}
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
                <View style={styles.headerContent}>
                    <View style={styles.locationContainer}>
                        <MaterialCommunityIcons
                            name="map-marker-radius"
                            size={moderateScale(22)}
                            color={T.primary}
                        />
                        <View style={styles.locationTextContainer}>
                            <Text style={[styles.locationTitle, { color: T.onBackground }]}>
                                Current Location
                            </Text>
                            <Text style={[styles.locationSubtitle, { color: T.muted }]}>
                                University Campus Area
                            </Text>
                        </View>
                    </View>

                    <View style={styles.headerIcons}>
                        <BellBadge
                            count={3}
                            iconColor={T.onPrimary}
                            badgeBg={T.primary}
                            badgeTextColor={T.onPrimary}
                            containerStyle={[styles.hIcon, { backgroundColor: T.accent }]}
                            onPress={() => navigation.navigate("NotificationScreen")}
                            accessibilityLabel="Open notifications"
                        />
                    </View>
                </View>
            </Animated.View>

            {/* Search */}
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
                        styles.searchRowAdvanced,
                        {
                            backgroundColor: T.surface,
                            borderColor: T.border,
                        },
                    ]}
                >
                    <View style={styles.searchLeftSection}>
                        <MaterialCommunityIcons
                            name="magnify"
                            size={moderateScale(18)}
                            color={T.muted}
                        />
                        <TextInput
                            placeholder="Search properties or areas..."
                            placeholderTextColor={T.muted}
                            style={[styles.searchInputAdvanced, { color: T.onBackground }]}
                            onFocus={() => setSearchFocused(true)}
                            onBlur={() => setSearchFocused(false)}
                        />
                    </View>

                    <TouchableOpacity
                        style={[
                            styles.filterButtonAdvanced,
                            {
                                backgroundColor: T.primary,
                                opacity: searchFocused ? 0.9 : 1,
                            },
                        ]}
                        activeOpacity={0.7}
                        onPress={() => {
                            setHasFilters(!hasFilters);
                            // navigation.navigate("FilterScreen")
                        }}
                    >
                        <MaterialCommunityIcons
                            name="filter-variant"
                            size={moderateScale(16)}
                            color={T.onPrimary}
                        />
                        {hasFilters && (
                            <View style={[styles.filterBadge, { borderColor: T.surface }]}>
                                <Text style={styles.filterBadgeText}>3</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                </View>
            </Animated.View>

            {/* Content */}
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {/* Banner Carousel */}
                <View style={styles.carouselContainer}>
                    <Animated.FlatList
                        data={BANNERS}
                        keyExtractor={(item) => item.id}
                        horizontal
                        pagingEnabled
                        showsHorizontalScrollIndicator={false}
                        onScroll={Animated.event(
                            [{ nativeEvent: { contentOffset: { x: scrollX } } }],
                            { useNativeDriver: false }
                        )}
                        scrollEventThrottle={16}
                        renderItem={({ item, index }) => {
                            const inputRange = [
                                (index - 1) * width,
                                index * width,
                                (index + 1) * width,
                            ];

                            const scaleValue = scrollX.interpolate({
                                inputRange,
                                outputRange: [0.9, 1, 0.9],
                                extrapolate: "clamp",
                            });

                            return (
                                <Animated.View
                                    style={[
                                        styles.bannerCard,
                                        {
                                            transform: [{ scale: scaleValue }],
                                        },
                                    ]}
                                >
                                    <LinearGradient
                                        colors={item.gradient}
                                        style={styles.bannerGradient}
                                        start={{ x: 0, y: 0 }}
                                        end={{ x: 1, y: 0 }}
                                    >
                                        <View style={styles.bannerContent}>
                                            <View style={styles.bannerBadge}>
                                                <MaterialCommunityIcons
                                                    name="lightning-bolt"
                                                    size={moderateScale(14)}
                                                    color="#FFFFFF"
                                                />
                                                <Text style={styles.bannerBadgeText}>
                                                    LIMITED OFFER
                                                </Text>
                                            </View>

                                            <Text style={styles.bannerTitle}>{item.title}</Text>
                                            <Text style={styles.bannerSubtitle}>{item.sub}</Text>

                                            <TouchableOpacity
                                                style={styles.bannerButton}
                                                activeOpacity={0.8}
                                            >
                                                <Text style={styles.bannerButtonText}>
                                                    Explore Now
                                                </Text>
                                                <MaterialCommunityIcons
                                                    name="arrow-right"
                                                    size={moderateScale(16)}
                                                    color="#FFFFFF"
                                                />
                                            </TouchableOpacity>
                                        </View>

                                        <Image
                                            source={item.img}
                                            style={styles.bannerImage}
                                            resizeMode="cover"
                                        />
                                    </LinearGradient>
                                </Animated.View>
                            );
                        }}
                    />
                    {renderBannerDots()}
                </View>

                {/* Categories */}
                <Animated.View
                    style={[
                        styles.section,
                        {
                            opacity: categoryAnim,
                            transform: [
                                {
                                    translateY: categoryAnim.interpolate({
                                        inputRange: [0, 1],
                                        outputRange: [30, 0],
                                    }),
                                },
                            ],
                        },
                    ]}
                >
                    <View className="section-header" style={styles.sectionHeader}>
                        <Text style={[styles.sectionTitle, { color: T.onBackground }]}>
                            Browse Categories
                        </Text>
                        <TouchableOpacity>
                            <Text style={[styles.seeAll, { color: T.primary }]}>See all</Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.categoriesContainer}
                    >
                        {CATEGORIES.map((category) => (
                            <TouchableOpacity
                                key={category.id}
                                style={[
                                    styles.categoryCard,
                                    activeCategory === category.id && styles.categoryCardActive,
                                    {
                                        backgroundColor:
                                            activeCategory === category.id
                                                ? category.color
                                                : T.surface,
                                        borderColor:
                                            activeCategory === category.id
                                                ? category.color
                                                : T.border,
                                    },
                                ]}
                                onPress={() => handleCategoryPress(category.id)}
                                activeOpacity={0.8}
                            >
                                <View
                                    style={[
                                        styles.categoryIconContainer,
                                        activeCategory === category.id &&
                                        styles.categoryIconActive,
                                        {
                                            backgroundColor:
                                                activeCategory === category.id
                                                    ? "#FFFFFF"
                                                    : T.ripple,
                                        },
                                    ]}
                                >
                                    <MaterialCommunityIcons
                                        name={category.icon}
                                        size={moderateScale(20)}
                                        color={
                                            activeCategory === category.id
                                                ? category.color
                                                : T.onBackground
                                        }
                                    />
                                </View>
                                <Text
                                    style={[
                                        styles.categoryLabel,
                                        {
                                            color:
                                                activeCategory === category.id
                                                    ? "#FFFFFF"
                                                    : T.onBackground,
                                        },
                                    ]}
                                >
                                    {category.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </Animated.View>

                {/* Top 3 Properties before Special Offers */}
                {topProperties.length > 0 && (
                    <Animated.View
                        style={[
                            styles.section,
                            {
                                opacity: cardAnim,
                                transform: [
                                    {
                                        translateY: cardAnim.interpolate({
                                            inputRange: [0, 1],
                                            outputRange: [30, 0],
                                        }),
                                    },
                                ],
                            },
                        ]}
                    >
                        <View style={styles.sectionHeader}>
                            <View>
                                <Text
                                    style={[styles.sectionTitle, { color: T.onBackground }]}
                                >
                                    Top Picks for You
                                </Text>
                                <Text
                                    style={[styles.sectionSubtitle, { color: T.muted }]}
                                >
                                    Handpicked options based on students like you
                                </Text>
                            </View>
                            <TouchableOpacity
                                onPress={() =>
                                    navigation.navigate("FeaturedListSeeAllScreen")
                                }
                            >
                                <Text style={[styles.seeAll, { color: T.primary }]}>
                                    View all
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {topProperties.map(renderPropertyCard)}
                    </Animated.View>
                )}

                {/* Special Offers / Posters */}
                <Animated.View
                    style={[
                        styles.section,
                        {
                            opacity: posterAnim,
                            transform: [
                                {
                                    translateY: posterAnim.interpolate({
                                        inputRange: [0, 1],
                                        outputRange: [30, 0],
                                    }),
                                },
                            ],
                        },
                    ]}
                >
                    <View style={styles.sectionHeader}>
                        <View>
                            <Text
                                style={[styles.sectionTitle, { color: T.onBackground }]}
                            >
                                Special Offers
                            </Text>
                            <Text
                                style={[styles.sectionSubtitle, { color: T.muted }]}
                            >
                                Exclusive deals for students
                            </Text>
                        </View>
                        <TouchableOpacity>
                            <Text style={[styles.seeAll, { color: T.primary }]}>
                                View all
                            </Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.postersContainer}>
                        <Animated.FlatList
                            data={POSTERS}
                            keyExtractor={(item) => item.id}
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            onScroll={Animated.event(
                                [
                                    {
                                        nativeEvent: {
                                            contentOffset: { x: posterScrollX },
                                        },
                                    },
                                ],
                                { useNativeDriver: false }
                            )}
                            scrollEventThrottle={16}
                            contentContainerStyle={styles.postersList}
                            renderItem={({ item, index }) => {
                                const inputRange = [
                                    (index - 1) * (width - scale(80)),
                                    index * (width - scale(80)),
                                    (index + 1) * (width - scale(80)),
                                ];

                                const scaleValue = posterScrollX.interpolate({
                                    inputRange,
                                    outputRange: [0.95, 1, 0.95],
                                    extrapolate: "clamp",
                                });

                                return (
                                    <Animated.View
                                        style={[
                                            styles.posterCard,
                                            {
                                                transform: [{ scale: scaleValue }],
                                            },
                                        ]}
                                    >
                                        <LinearGradient
                                            colors={item.gradient}
                                            style={styles.posterGradient}
                                            start={{ x: 0, y: 0 }}
                                            end={{ x: 1, y: 1 }}
                                        >
                                            {/* Pattern */}
                                            <View style={styles.posterPattern}>
                                                <View style={styles.patternCircle1} />
                                                <View style={styles.patternCircle2} />
                                            </View>

                                            <Image
                                                source={item.bgImage}
                                                style={styles.posterBgImage}
                                                resizeMode="cover"
                                                blurRadius={2}
                                            />

                                            <View style={styles.posterContent}>
                                                {/* Offer Badge */}
                                                <View style={styles.offerBadge}>
                                                    <MaterialCommunityIcons
                                                        name={item.icon}
                                                        size={moderateScale(14)}
                                                        color="#FFFFFF"
                                                    />
                                                    <Text style={styles.offerBadgeText}>
                                                        {item.discount ||
                                                            item.reward ||
                                                            item.offer}
                                                    </Text>
                                                </View>

                                                {/* Timer Badge */}
                                                <View style={styles.timerBadge}>
                                                    <MaterialCommunityIcons
                                                        name="clock-outline"
                                                        size={moderateScale(12)}
                                                        color="#FFFFFF"
                                                    />
                                                    <Text style={styles.timerText}>
                                                        {item.timeLeft}
                                                    </Text>
                                                </View>

                                                {/* Title & Description */}
                                                <Text style={styles.posterTitle}>
                                                    {item.title}
                                                </Text>
                                                <Text style={styles.posterDescription}>
                                                    {item.description}
                                                </Text>

                                                {/* Coupon */}
                                                <View style={styles.couponContainer}>
                                                    <View style={styles.couponCodeBox}>
                                                        <MaterialCommunityIcons
                                                            name="tag-outline"
                                                            size={moderateScale(16)}
                                                            color="#FFFFFF"
                                                            style={styles.couponIcon}
                                                        />
                                                        <Text style={styles.couponCode}>
                                                            {item.code}
                                                        </Text>
                                                    </View>
                                                    <TouchableOpacity
                                                        style={[
                                                            styles.copyButton,
                                                            copiedCode === item.code &&
                                                            styles.copyButtonActive,
                                                        ]}
                                                        onPress={() =>
                                                            copyCouponCode(item.code)
                                                        }
                                                        activeOpacity={0.7}
                                                    >
                                                        <MaterialCommunityIcons
                                                            name={
                                                                copiedCode === item.code
                                                                    ? "check"
                                                                    : "content-copy"
                                                            }
                                                            size={moderateScale(14)}
                                                            color="#FFFFFF"
                                                        />
                                                        <Text style={styles.copyButtonText}>
                                                            {copiedCode === item.code
                                                                ? "Copied!"
                                                                : "Copy"}
                                                        </Text>
                                                    </TouchableOpacity>
                                                </View>

                                                {/* CTA */}
                                                <TouchableOpacity
                                                    style={styles.posterButton}
                                                    activeOpacity={0.8}
                                                    onPress={() =>
                                                        navigation.navigate(
                                                            "OffersScreen"
                                                        )
                                                    }
                                                >
                                                    <Text style={styles.posterButtonText}>
                                                        Claim Offer
                                                    </Text>
                                                    <MaterialCommunityIcons
                                                        name="arrow-right"
                                                        size={moderateScale(16)}
                                                        color="#FFFFFF"
                                                    />
                                                </TouchableOpacity>
                                            </View>

                                            {/* Decor */}
                                            <View style={styles.decorativeCircle} />
                                            <View style={styles.decorativeTriangle} />
                                        </LinearGradient>
                                    </Animated.View>
                                );
                            }}
                        />
                        {renderPosterDots()}
                    </View>
                </Animated.View>

                {/* Sponsored Company Advertisement Slot */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <View>
                            <Text
                                style={[styles.sectionTitle, { color: T.onBackground }]}
                            >
                                Sponsored Space
                            </Text>
                            <Text
                                style={[styles.sectionSubtitle, { color: T.muted }]}
                            >
                                Perfect spot for partner brands & services
                            </Text>
                        </View>
                    </View>

                    <LinearGradient
                        colors={["#232526", "#414345"]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.companyAdCard}
                    >
                        <View style={styles.companyAdBadge}>
                            <MaterialCommunityIcons
                                name="bullhorn-outline"
                                size={moderateScale(14)}
                                color="#FFFFFF"
                            />
                            <Text style={styles.companyAdBadgeText}>
                                PROMOTED SPACE
                            </Text>
                        </View>

                        <Text style={styles.companyAdTitle}>
                            Your Brand, In Front of Thousands of Students
                        </Text>
                        <Text style={styles.companyAdDescription}>
                            Promote packers & movers, furniture rental, internet plans,
                            coaching classes or any student-focused service right here.
                        </Text>

                        <View style={styles.companyAdFooter}>
                            <Text style={styles.companyAdHint}>
                                Want to advertise here?
                            </Text>
                            <TouchableOpacity
                                style={styles.companyAdButton}
                                activeOpacity={0.8}
                                onPress={() => {
                                    // Apna advertise screen / contact ya kuch bhi yaha
                                    navigation.navigate("AdvertiseWithUsScreen");
                                }}
                            >
                                <Text style={styles.companyAdButtonText}>
                                    Contact Sales
                                </Text>
                                <MaterialCommunityIcons
                                    name="arrow-right"
                                    size={moderateScale(14)}
                                    color="#000"
                                />
                            </TouchableOpacity>
                        </View>
                    </LinearGradient>
                </View>

                {/* Remaining Properties (after Special Offers & Sponsored) */}
                {remainingProperties.length > 0 && (
                    <Animated.View
                        style={[
                            styles.section,
                            {
                                opacity: cardAnim,
                                transform: [
                                    {
                                        translateY: cardAnim.interpolate({
                                            inputRange: [0, 1],
                                            outputRange: [30, 0],
                                        }),
                                    },
                                ],
                            },
                        ]}
                    >
                        <View style={styles.sectionHeader}>
                            <View>
                                <Text
                                    style={[styles.sectionTitle, { color: T.onBackground }]}
                                >
                                    More Properties Near You
                                </Text>
                                <Text
                                    style={[styles.sectionSubtitle, { color: T.muted }]}
                                >
                                    Explore more living options
                                </Text>
                            </View>
                            <TouchableOpacity
                                onPress={() =>
                                    navigation.navigate("FeaturedListSeeAllScreen")
                                }
                            >
                                <Text style={[styles.seeAll, { color: T.primary }]}>
                                    View all
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {remainingProperties.map(renderPropertyCard)}
                    </Animated.View>
                )}

                {/* Footer Spacer */}
                <View style={{ height: TAB_BAR_SPACE }} />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        paddingHorizontal: scale(20),
        paddingVertical: verticalScale(10),
    },
    headerContent: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    locationContainer: {
        flexDirection: "row",
        alignItems: "center",
        flex: 1,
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
    locationTextContainer: {
        marginLeft: scale(10),
    },
    locationTitle: {
        fontSize: moderateScale(14),
        fontWeight: "700",
    },
    locationSubtitle: {
        fontSize: moderateScale(12),
        marginTop: 2,
    },
    searchContainer: {
        paddingHorizontal: scale(20),
        marginTop: verticalScale(5),
        marginBottom: verticalScale(15),
    },
    searchRowAdvanced: {
        flexDirection: "row",
        alignItems: "center",
        borderRadius: scale(12),
        borderWidth: 1,
        height: verticalScale(42),
        paddingRight: scale(8),
        overflow: "hidden",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    searchLeftSection: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: scale(12),
        height: "100%",
    },
    searchInputAdvanced: {
        flex: 1,
        height: "100%",
        fontSize: moderateScale(14),
        marginLeft: scale(10),
        paddingRight: scale(8),
    },
    filterButtonAdvanced: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: scale(14),
        height: "80%",
        borderRadius: scale(8),
        position: "relative",
    },
    filterBadge: {
        position: "absolute",
        top: -6,
        right: -6,
        backgroundColor: "#FF4757",
        width: scale(18),
        height: scale(18),
        borderRadius: scale(9),
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 2,
    },
    filterBadgeText: {
        color: "#FFFFFF",
        fontSize: moderateScale(10),
        fontWeight: "700",
    },
    scrollContent: {
        paddingBottom: verticalScale(20),
    },
    carouselContainer: {
        marginTop: verticalScale(10),
    },
    bannerCard: {
        width: width - scale(40),
        height: verticalScale(160),
        marginHorizontal: scale(20),
        borderRadius: scale(20),
        overflow: "hidden",
    },
    bannerGradient: {
        flex: 1,
        flexDirection: "row",
        padding: scale(20),
    },
    bannerContent: {
        flex: 1,
        justifyContent: "center",
    },
    bannerBadge: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "rgba(255,255,255,0.2)",
        paddingHorizontal: scale(10),
        paddingVertical: verticalScale(4),
        borderRadius: scale(20),
        alignSelf: "flex-start",
    },
    bannerBadgeText: {
        color: "#FFFFFF",
        fontSize: moderateScale(10),
        fontWeight: "700",
        marginLeft: scale(5),
    },
    bannerTitle: {
        color: "#FFFFFF",
        fontSize: moderateScale(22),
        fontWeight: "800",
        marginTop: verticalScale(10),
    },
    bannerSubtitle: {
        color: "rgba(255,255,255,0.9)",
        fontSize: moderateScale(14),
        marginTop: verticalScale(5),
    },
    bannerButton: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "rgba(255,255,255,0.2)",
        paddingHorizontal: scale(16),
        paddingVertical: verticalScale(8),
        borderRadius: scale(12),
        alignSelf: "flex-start",
        marginTop: verticalScale(15),
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.3)",
    },
    bannerButtonText: {
        color: "#FFFFFF",
        fontSize: moderateScale(13),
        fontWeight: "700",
        marginRight: scale(5),
    },
    bannerImage: {
        width: scale(120),
        height: verticalScale(120),
        borderRadius: scale(15),
        marginLeft: scale(10),
    },
    dotsContainer: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        marginTop: verticalScale(15),
    },
    dot: {
        height: scale(8),
        borderRadius: scale(4),
        marginHorizontal: scale(4),
    },
    section: {
        marginTop: verticalScale(25),
    },
    sectionHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: scale(20),
        marginBottom: verticalScale(15),
    },
    sectionTitle: {
        fontSize: moderateScale(20),
        fontWeight: "800",
    },
    sectionSubtitle: {
        fontSize: moderateScale(12),
        marginTop: verticalScale(2),
    },
    seeAll: {
        fontSize: moderateScale(14),
        fontWeight: "700",
    },
    categoriesContainer: {
        paddingHorizontal: scale(20),
    },
    categoryCard: {
        alignItems: "center",
        paddingHorizontal: scale(15),
        paddingVertical: verticalScale(12),
        borderRadius: scale(15),
        marginRight: scale(12),
        borderWidth: 2,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 3,
    },
    categoryCardActive: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 6,
    },
    categoryIconContainer: {
        width: scale(45),
        height: scale(45),
        borderRadius: scale(22.5),
        alignItems: "center",
        justifyContent: "center",
        marginBottom: verticalScale(8),
    },
    categoryIconActive: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 4,
    },
    categoryLabel: {
        fontSize: moderateScale(12),
        fontWeight: "700",
    },

    // Posters
    postersContainer: {
        marginTop: verticalScale(5),
    },
    postersList: {
        paddingHorizontal: scale(20),
    },
    posterCard: {
        width: width - scale(80),
        height: verticalScale(200),
        borderRadius: scale(20),
        marginRight: scale(20),
        overflow: "hidden",
    },
    posterGradient: {
        flex: 1,
        position: "relative",
        padding: scale(20),
    },
    posterPattern: {
        position: "absolute",
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        opacity: 0.1,
    },
    patternCircle1: {
        position: "absolute",
        top: -50,
        right: -50,
        width: 150,
        height: 150,
        borderRadius: 75,
        backgroundColor: "#FFFFFF",
    },
    patternCircle2: {
        position: "absolute",
        bottom: -30,
        left: -30,
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: "#FFFFFF",
    },
    posterBgImage: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        opacity: 0.15,
    },
    posterContent: {
        flex: 1,
        zIndex: 2,
    },
    offerBadge: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "rgba(255,255,255,0.25)",
        paddingHorizontal: scale(12),
        paddingVertical: verticalScale(6),
        borderRadius: scale(20),
        alignSelf: "flex-start",
        marginBottom: verticalScale(15),
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.3)",
    },
    offerBadgeText: {
        color: "#FFFFFF",
        fontSize: moderateScale(12),
        fontWeight: "800",
        marginLeft: scale(6),
    },
    timerBadge: {
        position: "absolute",
        top: 0,
        right: 0,
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "rgba(0,0,0,0.3)",
        paddingHorizontal: scale(10),
        paddingVertical: verticalScale(4),
        borderRadius: scale(12),
    },
    timerText: {
        color: "#FFFFFF",
        fontSize: moderateScale(10),
        fontWeight: "700",
        marginLeft: scale(4),
    },
    posterTitle: {
        color: "#FFFFFF",
        fontSize: moderateScale(22),
        fontWeight: "900",
        marginBottom: verticalScale(5),
        textShadowColor: "rgba(0,0,0,0.3)",
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 3,
    },
    posterDescription: {
        color: "rgba(255,255,255,0.95)",
        fontSize: moderateScale(14),
        marginBottom: verticalScale(20),
        fontWeight: "500",
    },
    couponContainer: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: verticalScale(20),
    },
    couponCodeBox: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "rgba(255,255,255,0.15)",
        paddingHorizontal: scale(15),
        paddingVertical: verticalScale(10),
        borderRadius: scale(12),
        marginRight: scale(10),
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.25)",
        borderStyle: "dashed",
    },
    couponIcon: {
        marginRight: scale(10),
    },
    couponCode: {
        color: "#FFFFFF",
        fontSize: moderateScale(16),
        fontWeight: "800",
        letterSpacing: 1,
    },
    copyButton: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "rgba(255,255,255,0.25)",
        paddingHorizontal: scale(15),
        paddingVertical: verticalScale(10),
        borderRadius: scale(12),
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.3)",
    },
    copyButtonActive: {
        backgroundColor: "rgba(76, 217, 100, 0.8)",
    },
    copyButtonText: {
        color: "#FFFFFF",
        fontSize: moderateScale(12),
        fontWeight: "700",
        marginLeft: scale(6),
    },
    posterButton: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        paddingHorizontal: scale(16),
        paddingVertical: verticalScale(5),
        borderRadius: scale(15),
        alignSelf: "center",
        minWidth: "60%",
        justifyContent: "center",
    },
    posterButtonText: {
        color: "#000",
        fontSize: moderateScale(15),
        fontWeight: "900",
        marginRight: scale(8),
    },
    decorativeCircle: {
        position: "absolute",
        bottom: -30,
        right: -30,
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: "rgba(255,255,255,0.1)",
    },
    decorativeTriangle: {
        position: "absolute",
        top: -20,
        left: -20,
        width: 60,
        height: 60,
        borderLeftWidth: 30,
        borderRightWidth: 30,
        borderBottomWidth: 60,
        borderLeftColor: "transparent",
        borderRightColor: "transparent",
        borderBottomColor: "rgba(255,255,255,0.1)",
    },
    posterDotsContainer: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        marginTop: verticalScale(15),
        marginBottom: verticalScale(5),
    },
    posterDot: {
        height: scale(6),
        borderRadius: scale(3),
        marginHorizontal: scale(3),
    },

    // Properties
    propertyCard: {
        marginHorizontal: scale(20),
        marginBottom: verticalScale(20),
        borderRadius: scale(20),
        overflow: "hidden",
        borderWidth: 1,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 8,
    },
    propertyImageContainer: {
        height: verticalScale(180),
        position: "relative",
    },
    propertyImage: {
        width: "100%",
        height: "100%",
    },
    imageGradient: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: "50%",
    },
    priceTag: {
        position: "absolute",
        top: scale(15),
        left: scale(15),
        backgroundColor: "#FFFFFF",
        paddingHorizontal: scale(12),
        paddingVertical: verticalScale(6),
        borderRadius: scale(20),
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 4,
    },
    priceText: {
        fontSize: moderateScale(14),
        fontWeight: "800",
        color: "#000",
    },
    likeButton: {
        position: "absolute",
        top: scale(15),
        right: scale(15),
        width: scale(40),
        height: scale(40),
        borderRadius: scale(20),
        backgroundColor: "rgba(0,0,0,0.3)",
        alignItems: "center",
        justifyContent: "center",
    },
    ratingBadge: {
        position: "absolute",
        bottom: scale(15),
        right: scale(15),
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "rgba(0,0,0,0.6)",
        paddingHorizontal: scale(10),
        paddingVertical: verticalScale(4),
        borderRadius: scale(20),
    },
    ratingText: {
        color: "#FFFFFF",
        fontSize: moderateScale(12),
        fontWeight: "700",
        marginLeft: scale(4),
    },
    propertyDetails: {
        padding: scale(15),
    },
    propertyTitle: {
        fontSize: moderateScale(18),
        fontWeight: "800",
        marginBottom: verticalScale(5),
    },
    propertyMeta: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: verticalScale(10),
    },
    propertyLocation: {
        fontSize: moderateScale(12),
        marginLeft: scale(5),
    },
    featuresContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        marginTop: verticalScale(10),
        marginBottom: verticalScale(15),
    },
    featureBadge: {
        paddingHorizontal: scale(10),
        paddingVertical: verticalScale(5),
        borderRadius: scale(15),
        marginRight: scale(8),
        marginBottom: verticalScale(5),
    },
    featureText: {
        fontSize: moderateScale(11),
        fontWeight: "600",
    },
    propertyActions: {
        flexDirection: "row",
        justifyContent: "space-between",
    },
    detailsButton: {
        flex: 1,
        paddingVertical: verticalScale(10),
        borderRadius: scale(12),
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1,
        marginRight: scale(10),
    },
    detailsButtonText: {
        fontSize: moderateScale(14),
        fontWeight: "700",
    },
    bookButton: {
        flex: 1,
        flexDirection: "row",
        paddingVertical: verticalScale(10),
        borderRadius: scale(12),
        alignItems: "center",
        justifyContent: "center",
    },
    bookButtonText: {
        fontSize: moderateScale(14),
        fontWeight: "800",
        marginRight: scale(5),
    },

    // Company Ad Slot
    companyAdCard: {
        marginHorizontal: scale(20),
        borderRadius: scale(20),
        padding: scale(18),
        overflow: "hidden",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.18,
        shadowRadius: 10,
        elevation: 8,
    },
    companyAdBadge: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        backgroundColor: "rgba(255,255,255,0.16)",
        paddingHorizontal: scale(10),
        paddingVertical: verticalScale(4),
        borderRadius: scale(20),
        marginBottom: verticalScale(12),
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.35)",
    },
    companyAdBadgeText: {
        color: "#FFFFFF",
        fontSize: moderateScale(10),
        fontWeight: "800",
        marginLeft: scale(6),
        letterSpacing: 0.5,
    },
    companyAdTitle: {
        color: "#FFFFFF",
        fontSize: moderateScale(18),
        fontWeight: "900",
        marginBottom: verticalScale(8),
    },
    companyAdDescription: {
        color: "rgba(255,255,255,0.9)",
        fontSize: moderateScale(13),
        lineHeight: 18,
        marginBottom: verticalScale(16),
    },
    companyAdFooter: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    companyAdHint: {
        color: "rgba(255,255,255,0.8)",
        fontSize: moderateScale(12),
        flex: 1,
        marginRight: scale(10),
    },
    companyAdButton: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: scale(14),
        paddingVertical: verticalScale(8),
        borderRadius: scale(20),
        backgroundColor: "#FFFFFF",
    },
    companyAdButtonText: {
        fontSize: moderateScale(12),
        fontWeight: "800",
        color: "#000",
        marginRight: scale(6),
    },
});
