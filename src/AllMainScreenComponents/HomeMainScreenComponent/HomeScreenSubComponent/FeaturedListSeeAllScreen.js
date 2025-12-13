import React, { useMemo, useState, useRef } from "react";
import {
    SafeAreaView,
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Image,
    StatusBar,
    Animated,
    Modal,
    ScrollView,
    TextInput,
    Linking, // 👈 NEW
} from "react-native";
import {
    scale,
    verticalScale,
    moderateScale,
} from "react-native-size-matters";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import Ionicons from "react-native-vector-icons/Ionicons";

const AnimatedFlatList = Animated.createAnimatedComponent(FlatList);

/* ---------- Dummy data (replace with API data later) ---------- */
const PROPERTIES = [
    {
        id: "p1",
        title: "City View Residency",
        price: "₹11,500/mo",
        distance: "1.2 km",
        locality: "Near ABC University",
        rating: 4.8,
        image:
            "https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg?auto=compress&cs=tinysrgb&w=800",
        tags: ["AC", "WiFi", "Laundry", "Parking", "Gym"],
        type: "Apartment",
        beds: 2,
        baths: 1,
        area: "900 sq ft",
    },
    {
        id: "p2",
        title: "Palm Beach Villa",
        price: "₹14,000/mo",
        distance: "2.5 km",
        locality: "Lakeview Road",
        rating: 4.6,
        image:
            "https://images.pexels.com/photos/261102/pexels-photo-261102.jpeg?auto=compress&cs=tinysrgb&w=800",
        tags: ["Furnished", "Parking", "Balcony", "Pool", "Garden"],
        type: "Villa",
        beds: 3,
        baths: 2,
        area: "1200 sq ft",
    },
    {
        id: "p3",
        title: "Green Park Homes",
        price: "₹9,800/mo",
        distance: "800 m",
        locality: "University Campus",
        rating: 4.4,
        image:
            "https://images.pexels.com/photos/439391/pexels-photo-439391.jpeg?auto=compress&cs=tinysrgb&w=800",
        tags: ["AC", "WiFi", "Security", "CCTV"],
        type: "Studio",
        beds: 1,
        baths: 1,
        area: "600 sq ft",
    },
    {
        id: "p4",
        title: "Luxury Downtown Penthouse",
        price: "₹22,500/mo",
        distance: "3.2 km",
        locality: "Downtown",
        rating: 4.9,
        image:
            "https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=800",
        tags: ["AC", "WiFi", "Gym", "Pool", "Concierge", "Parking"],
        type: "Penthouse",
        beds: 3,
        baths: 3,
        area: "1800 sq ft",
    },
    {
        id: "p5",
        title: "Cozy Studio Apartment",
        price: "₹8,500/mo",
        distance: "1.5 km",
        locality: "City Center",
        rating: 4.2,
        image:
            "https://images.pexels.com/photos/1457842/pexels-photo-1457842.jpeg?auto=compress&cs=tinysrgb&w=800",
        tags: ["Furnished", "WiFi", "AC"],
        type: "Studio",
        beds: 1,
        baths: 1,
        area: "500 sq ft",
    },
];

/* ---------- Promo banners (top banner section) ---------- */
const PROMO_BANNERS = [
    {
        id: "b1",
        title: "Student Move-In Offer",
        sub: "Get up to ₹1,000 off on your first month’s rent.",
        badge: "LIMITED TIME",
        color: "#FF4B6E",
        bg: "#FFE7EE",
        icon: "gift-outline",
    },
    {
        id: "b2",
        title: "Friends & Flatmates",
        sub: "Refer a friend & both get instant rewards.",
        badge: "REFER & EARN",
        color: "#3B82F6",
        bg: "#E0ECFF",
        icon: "account-multiple-plus",
    },
    {
        id: "b3",
        title: "Long Stay Benefits",
        sub: "Extra discounts on 6+ month bookings.",
        badge: "LONG STAY",
        color: "#10B981",
        bg: "#D1FAE5",
        icon: "calendar-month",
    },
];

/* ---------- Sponsored services strip ---------- */
const SPONSORED_SERVICES = [
    {
        id: "s1",
        title: "MoveEasy Packers",
        tag: "Packers & Movers",
        icon: "truck-fast",
        color: "#FFB020",
    },
    {
        id: "s2",
        title: "SpeedNet Fiber",
        tag: "WiFi Setup",
        icon: "wifi",
        color: "#3B82F6",
    },
    {
        id: "s3",
        title: "CleanNest",
        tag: "Room Cleaning",
        icon: "broom",
        color: "#10B981",
    },
];

/* ---------- Video Ad (Sponsored video promo) ---------- */
const VIDEO_AD = {
    id: "v1",
    title: "Watch a 30 sec tour of premium rooms",
    sub: "See how fully-furnished student rooms look before you visit.",
    tag: "SPONSORED VIDEO",
    duration: "0:30",
    url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", // 👈 sample online video
};

/* -------------------- Property Card Component ------------------- */
const PropertyCard = ({ item, onPress }) => {
    return (
        <TouchableOpacity
            activeOpacity={0.9}
            style={styles.card}
            onPress={onPress}
        >
            {/* Image + overlays */}
            <View style={styles.imageWrapper}>
                <Image source={{ uri: item.image }} style={styles.image} />

                <View style={styles.imageOverlay} />

                <View style={styles.imageTopRow}>
                    <View style={styles.priceTag}>
                        <Text style={styles.priceText}>{item.price}</Text>
                    </View>
                    <TouchableOpacity style={styles.heartBtn}>
                        <MaterialCommunityIcons
                            name="heart-outline"
                            size={moderateScale(20)}
                            color="#FFFFFF"
                        />
                    </TouchableOpacity>
                </View>

                <View style={styles.imageBottomRow}>
                    <View style={styles.propertyTypeBadge}>
                        <Text style={styles.propertyTypeText}>{item.type}</Text>
                    </View>
                    <View style={styles.ratingBadge}>
                        <MaterialCommunityIcons
                            name="star"
                            size={moderateScale(12)}
                            color="#FFD700"
                        />
                        <Text style={styles.ratingText}>{item.rating}</Text>
                    </View>
                </View>
            </View>

            {/* Details */}
            <View style={styles.cardBody}>
                <View style={styles.cardHeader}>
                    <Text numberOfLines={1} style={styles.title}>
                        {item.title}
                    </Text>
                    <View style={styles.distanceBadge}>
                        <Ionicons
                            name="location-sharp"
                            size={moderateScale(12)}
                            color="#FF4B6E"
                        />
                        <Text style={styles.distanceText}>{item.distance}</Text>
                    </View>
                </View>

                <View style={styles.locationRow}>
                    <MaterialCommunityIcons
                        name="map-marker-outline"
                        size={moderateScale(14)}
                        color="#777"
                    />
                    <Text numberOfLines={1} style={styles.locationText}>
                        {item.locality}
                    </Text>
                </View>

                {/* Property Features */}
                <View style={styles.featuresRow}>
                    <View style={styles.featureItem}>
                        <MaterialCommunityIcons
                            name="bed-king-outline"
                            size={moderateScale(14)}
                            color="#666"
                        />
                        <Text style={styles.featureText}>{item.beds} Bed</Text>
                    </View>
                    <View style={styles.featureDivider} />
                    <View style={styles.featureItem}>
                        <MaterialCommunityIcons
                            name="shower"
                            size={moderateScale(14)}
                            color="#666"
                        />
                        <Text style={styles.featureText}>{item.baths} Bath</Text>
                    </View>
                    <View style={styles.featureDivider} />
                    <View style={styles.featureItem}>
                        <MaterialCommunityIcons
                            name="square-outline"
                            size={moderateScale(14)}
                            color="#666"
                        />
                        <Text style={styles.featureText}>{item.area}</Text>
                    </View>
                </View>

                {/* Tags */}
                <View style={styles.tagsRow}>
                    {item.tags?.slice(0, 3).map((t) => (
                        <View key={t} style={styles.tagChip}>
                            <Text style={styles.tagText}>{t}</Text>
                        </View>
                    ))}
                    {item.tags?.length > 3 && (
                        <View style={styles.moreTagChip}>
                            <Text style={styles.moreTagText}>+{item.tags.length - 3}</Text>
                        </View>
                    )}
                </View>

                {/* Buttons */}
                <View style={styles.cardFooter}>
                    <TouchableOpacity
                        style={styles.outlineBtn}
                        onPress={() => onPress?.()}
                    >
                        <Text style={styles.outlineText}>View Details</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.primaryBtn}>
                        <View style={styles.primaryBtnContent}>
                            <Text style={styles.primaryText}>Book Now</Text>
                            <MaterialCommunityIcons
                                name="arrow-right"
                                size={moderateScale(14)}
                                color="#FFFFFF"
                                style={{ marginLeft: scale(4) }}
                            />
                        </View>
                    </TouchableOpacity>
                </View>
            </View>
        </TouchableOpacity>
    );
};

/* ---------------------- Filter Modal Component -------------------- */
const FilterModal = ({ visible, onClose, onApply }) => {
    const [selectedFilters, setSelectedFilters] = useState({
        sortBy: "price_low",
        propertyType: [],
        priceRange: [5000, 25000],
        amenities: [],
    });

    const sortOptions = [
        { id: "price_low", label: "Price: Low to High" },
        { id: "price_high", label: "Price: High to Low" },
        { id: "distance", label: "Distance: Nearest First" },
        { id: "rating", label: "Highest Rated" },
        { id: "newest", label: "Newest First" },
    ];

    const propertyTypes = [
        { id: "apartment", label: "Apartment", icon: "office-building" },
        { id: "studio", label: "Studio", icon: "home-outline" },
        { id: "villa", label: "Villa", icon: "home-modern" },
        { id: "penthouse", label: "Penthouse", icon: "home-city" },
        { id: "shared", label: "Shared Room", icon: "account-multiple" },
    ];

    const amenitiesList = [
        { id: "ac", label: "Air Conditioning", icon: "air-conditioner" },
        { id: "wifi", label: "WiFi", icon: "wifi" },
        { id: "parking", label: "Parking", icon: "parking" },
        { id: "pool", label: "Swimming Pool", icon: "pool" },
        { id: "gym", label: "Gym", icon: "dumbbell" },
        { id: "laundry", label: "Laundry", icon: "washing-machine" },
        { id: "furnished", label: "Furnished", icon: "sofa" },
        { id: "security", label: "Security", icon: "shield-check" },
    ];

    const handleApply = () => {
        onApply(selectedFilters);
        onClose();
    };

    const handleReset = () => {
        setSelectedFilters({
            sortBy: "price_low",
            propertyType: [],
            priceRange: [5000, 25000],
            amenities: [],
        });
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={true}
            onRequestClose={onClose}
        >
            <View style={styles.modalContainer}>
                <View style={styles.modalContent}>
                    {/* Modal Header */}
                    <View style={styles.modalHeader}>
                        <View style={styles.modalHeaderLeft}>
                            <MaterialCommunityIcons
                                name="filter-variant"
                                size={moderateScale(24)}
                                color="#FF4B6E"
                            />
                            <Text style={styles.modalTitle}>Filters & Sort</Text>
                        </View>
                        <TouchableOpacity
                            onPress={onClose}
                            style={styles.modalCloseBtn}
                        >
                            <MaterialCommunityIcons
                                name="close"
                                size={moderateScale(24)}
                                color="#666"
                            />
                        </TouchableOpacity>
                    </View>

                    <ScrollView showsVerticalScrollIndicator={false}>
                        {/* Sort By Section */}
                        <View style={styles.filterSection}>
                            <Text style={styles.filterSectionTitle}>Sort By</Text>
                            <View style={styles.sortOptionsContainer}>
                                {sortOptions.map((option) => (
                                    <TouchableOpacity
                                        key={option.id}
                                        style={[
                                            styles.sortOption,
                                            selectedFilters.sortBy === option.id &&
                                            styles.sortOptionSelected,
                                        ]}
                                        onPress={() =>
                                            setSelectedFilters((prev) => ({
                                                ...prev,
                                                sortBy: option.id,
                                            }))
                                        }
                                    >
                                        <Text
                                            style={[
                                                styles.sortOptionText,
                                                selectedFilters.sortBy === option.id &&
                                                styles.sortOptionTextSelected,
                                            ]}
                                        >
                                            {option.label}
                                        </Text>
                                        {selectedFilters.sortBy === option.id && (
                                            <MaterialCommunityIcons
                                                name="check"
                                                size={moderateScale(16)}
                                                color="#FF4B6E"
                                                style={{ marginLeft: scale(6) }}
                                            />
                                        )}
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>

                        {/* Property Type Section */}
                        <View style={styles.filterSection}>
                            <Text style={styles.filterSectionTitle}>
                                Property Type
                            </Text>
                            <View style={styles.propertyTypeContainer}>
                                {propertyTypes.map((type) => {
                                    const isSelected =
                                        selectedFilters.propertyType.includes(
                                            type.id
                                        );
                                    return (
                                        <TouchableOpacity
                                            key={type.id}
                                            style={[
                                                styles.propertyTypeOption,
                                                isSelected &&
                                                styles.propertyTypeOptionSelected,
                                            ]}
                                            onPress={() => {
                                                setSelectedFilters((prev) => ({
                                                    ...prev,
                                                    propertyType: isSelected
                                                        ? prev.propertyType.filter(
                                                            (t) =>
                                                                t !== type.id
                                                        )
                                                        : [
                                                            ...prev.propertyType,
                                                            type.id,
                                                        ],
                                                }));
                                            }}
                                        >
                                            <MaterialCommunityIcons
                                                name={type.icon}
                                                size={moderateScale(18)}
                                                color={
                                                    isSelected
                                                        ? "#FFFFFF"
                                                        : "#666"
                                                }
                                            />
                                            <Text
                                                style={[
                                                    styles.propertyTypeText,
                                                    isSelected &&
                                                    styles.propertyTypeTextSelected,
                                                ]}
                                            >
                                                {type.label}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        </View>

                        {/* Price Range Section */}
                        <View style={styles.filterSection}>
                            <Text style={styles.filterSectionTitle}>
                                Price Range
                            </Text>
                            <View style={styles.priceRangeContainer}>
                                <View style={styles.priceRangeValues}>
                                    <View style={styles.priceValueBox}>
                                        <Text style={styles.priceLabel}>
                                            Min
                                        </Text>
                                        <Text style={styles.priceValue}>
                                            ₹{selectedFilters.priceRange[0]}
                                        </Text>
                                    </View>
                                    <View style={styles.priceValueBox}>
                                        <Text style={styles.priceLabel}>
                                            Max
                                        </Text>
                                        <Text style={styles.priceValue}>
                                            ₹{selectedFilters.priceRange[1]}
                                        </Text>
                                    </View>
                                </View>
                                <View style={styles.sliderTrack}>
                                    <View style={styles.sliderFill} />
                                    <View style={styles.sliderThumb} />
                                    <View
                                        style={[
                                            styles.sliderThumb,
                                            { left: "80%" },
                                        ]}
                                    />
                                </View>
                                <View style={styles.priceRangeLabels}>
                                    <Text style={styles.priceRangeLabel}>
                                        ₹5,000
                                    </Text>
                                    <Text style={styles.priceRangeLabel}>
                                        ₹50,000
                                    </Text>
                                </View>
                            </View>
                        </View>

                        {/* Amenities Section */}
                        <View style={styles.filterSection}>
                            <Text style={styles.filterSectionTitle}>
                                Amenities
                            </Text>
                            <View style={styles.amenitiesContainer}>
                                {amenitiesList.map((amenity) => {
                                    const isSelected =
                                        selectedFilters.amenities.includes(
                                            amenity.id
                                        );
                                    return (
                                        <TouchableOpacity
                                            key={amenity.id}
                                            style={[
                                                styles.amenityOption,
                                                isSelected &&
                                                styles.amenityOptionSelected,
                                            ]}
                                            onPress={() => {
                                                setSelectedFilters((prev) => ({
                                                    ...prev,
                                                    amenities: isSelected
                                                        ? prev.amenities.filter(
                                                            (a) =>
                                                                a !==
                                                                amenity.id
                                                        )
                                                        : [
                                                            ...prev.amenities,
                                                            amenity.id,
                                                        ],
                                                }));
                                            }}
                                        >
                                            <MaterialCommunityIcons
                                                name={amenity.icon}
                                                size={moderateScale(16)}
                                                color={
                                                    isSelected
                                                        ? "#FFFFFF"
                                                        : "#666"
                                                }
                                            />
                                            <Text
                                                style={[
                                                    styles.amenityText,
                                                    isSelected &&
                                                    styles.amenityTextSelected,
                                                ]}
                                            >
                                                {amenity.label}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        </View>
                    </ScrollView>

                    {/* Modal Footer */}
                    <View style={styles.modalFooter}>
                        <TouchableOpacity
                            style={styles.resetBtn}
                            onPress={handleReset}
                        >
                            <Text style={styles.resetBtnText}>Reset All</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.applyBtn}
                            onPress={handleApply}
                        >
                            <View style={styles.applyBtnContent}>
                                <MaterialCommunityIcons
                                    name="check"
                                    size={moderateScale(18)}
                                    color="#FFFFFF"
                                />
                                <Text style={styles.applyBtnText}>
                                    Apply Filters
                                </Text>
                            </View>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

/* ---------------------- Main Screen Component -------------------- */
const AllPropertiesScreen = ({ navigation }) => {
    const [showFilterModal, setShowFilterModal] = useState(false);
    const [activeFilters, setActiveFilters] = useState({});
    const [searchQuery, setSearchQuery] = useState("");
    const scrollY = useRef(new Animated.Value(0)).current;

    const data = useMemo(() => PROPERTIES, []);

    const filteredData = useMemo(() => {
        let list = [...data];

        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            list = list.filter(
                (item) =>
                    item.title.toLowerCase().includes(q) ||
                    item.locality.toLowerCase().includes(q) ||
                    item.type.toLowerCase().includes(q)
            );
        }

        // future: activeFilters ke hisab se sort / filter yaha

        return list;
    }, [data, searchQuery, activeFilters]);

    const handleFilterApply = (filters) => {
        setActiveFilters(filters);
        console.log("Applied filters:", filters);
    };

    const renderItem = ({ item }) => (
        <PropertyCard
            item={item}
            onPress={() =>
                navigation?.navigate?.("PropertyDetail", {
                    propertyId: item.id,
                })
            }
        />
    );

    const renderPromoBannerSection = () => (
        <View style={styles.promoSection}>
            <View style={styles.promoHeaderRow}>
                <View>
                    <Text style={styles.promoTitle}>Offers for you</Text>
                    <Text style={styles.promoSub}>
                        Special offers for students & working professionals
                    </Text>
                </View>
                <View style={styles.promoSponsoredPill}>
                    <Text style={styles.promoSponsoredText}>PROMOTED</Text>
                </View>
            </View>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.promoScrollContent}
            >
                {PROMO_BANNERS.map((banner) => (
                    <TouchableOpacity
                        key={banner.id}
                        activeOpacity={0.9}
                        style={[
                            styles.promoCard,
                            {
                                backgroundColor: banner.bg,
                                borderColor: banner.color + "33",
                            },
                        ]}
                    >
                        <View style={styles.promoBadge}>
                            <MaterialCommunityIcons
                                name={banner.icon}
                                size={moderateScale(14)}
                                color={banner.color}
                            />
                            <Text
                                style={[
                                    styles.promoBadgeText,
                                    { color: banner.color },
                                ]}
                            >
                                {banner.badge}
                            </Text>
                        </View>
                        <Text style={styles.promoCardTitle}>
                            {banner.title}
                        </Text>
                        <Text style={styles.promoCardSub}>
                            {banner.sub}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>
    );

    /* ----- NEW: Top 4 property cards (horizontal) ----- */
    const renderTopPropertiesSection = () => {
        if (!filteredData.length) return null;
        const topFour = filteredData.slice(0, 4);

        return (
            <View style={styles.topPropertiesSection}>
                <View style={styles.topPropertiesHeader}>
                    <Text style={styles.listHeaderTitle}>Top picks for you</Text>
                    <Text style={styles.viewAllText}>See all</Text>
                </View>

                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.topPropertiesScroll}
                >
                    {topFour.map((item) => (
                        <TouchableOpacity
                            key={item.id}
                            activeOpacity={0.9}
                            style={styles.topPropertyCard}
                            onPress={() =>
                                navigation?.navigate?.("PropertyDetail", {
                                    propertyId: item.id,
                                })
                            }
                        >
                            <Image
                                source={{ uri: item.image }}
                                style={styles.topPropertyImage}
                            />
                            <View style={styles.topPropertyBody}>
                                <Text
                                    numberOfLines={1}
                                    style={styles.topPropertyTitle}
                                >
                                    {item.title}
                                </Text>
                                <Text style={styles.topPropertyPrice}>
                                    {item.price}
                                </Text>
                                <View style={styles.topPropertyMetaRow}>
                                    <View style={styles.topPropertyMetaItem}>
                                        <Ionicons
                                            name="location-sharp"
                                            size={moderateScale(11)}
                                            color="#6B7280"
                                        />
                                        <Text
                                            numberOfLines={1}
                                            style={styles.topPropertyMetaText}
                                        >
                                            {item.distance}
                                        </Text>
                                    </View>
                                    <View style={styles.topPropertyMetaItem}>
                                        <MaterialCommunityIcons
                                            name="star"
                                            size={moderateScale(11)}
                                            color="#FBBF24"
                                        />
                                        <Text style={styles.topPropertyMetaText}>
                                            {item.rating}
                                        </Text>
                                    </View>
                                </View>
                            </View>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>
        );
    };

    const renderVideoAdSection = () => (
        <View style={styles.videoAdSection}>
            <View style={styles.videoAdTagRow}>
                <View style={styles.videoTagPill}>
                    <MaterialCommunityIcons
                        name="play-circle-outline"
                        size={moderateScale(14)}
                        color="#FF4B6E"
                    />
                    <Text style={styles.videoTagText}>
                        {VIDEO_AD.tag}
                    </Text>
                </View>
                <Text style={styles.videoDuration}>
                    {VIDEO_AD.duration}
                </Text>
            </View>

            <TouchableOpacity
                activeOpacity={0.9}
                style={styles.videoAdCard}
                onPress={() => {
                    if (VIDEO_AD.url) {
                        Linking.openURL(VIDEO_AD.url).catch((err) =>
                            console.warn("Failed to open video url", err)
                        );
                    }
                }}
            >
                <View style={styles.videoLeft}>
                    <Text style={styles.videoTitle}>{VIDEO_AD.title}</Text>
                    <Text style={styles.videoSub}>{VIDEO_AD.sub}</Text>
                </View>
                <View style={styles.videoThumb}>
                    <MaterialCommunityIcons
                        name="play"
                        size={moderateScale(22)}
                        color="#FFFFFF"
                    />
                </View>
            </TouchableOpacity>
        </View>
    );

    const renderSponsoredServicesStrip = () => (
        <View style={styles.sponsoredStrip}>
            <View style={styles.sponsoredStripHeader}>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <MaterialCommunityIcons
                        name="briefcase-check-outline"
                        size={moderateScale(16)}
                        color="#6B7280"
                    />
                    <Text style={styles.sponsoredStripTitle}>
                        Sponsored services near you
                    </Text>
                </View>
                <Text style={styles.sponsoredStripLink}>View all</Text>
            </View>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.sponsoredScrollContent}
            >
                {SPONSORED_SERVICES.map((item) => (
                    <TouchableOpacity
                        key={item.id}
                        activeOpacity={0.85}
                        style={styles.sponsoredCard}
                    >
                        <View
                            style={[
                                styles.sponsoredIconWrapper,
                                { backgroundColor: item.color + "22" },
                            ]}
                        >
                            <MaterialCommunityIcons
                                name={item.icon}
                                size={moderateScale(18)}
                                color={item.color}
                            />
                        </View>
                        <Text
                            style={styles.sponsoredTitle}
                            numberOfLines={1}
                        >
                            {item.title}
                        </Text>
                        <Text
                            style={styles.sponsoredTag}
                            numberOfLines={1}
                        >
                            {item.tag}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#F7F8FC" />

            {/* Header */}
            <Animated.View style={styles.header}>
                <View style={styles.headerTop}>
                    <TouchableOpacity
                        style={styles.iconBtn}
                        onPress={() => navigation?.goBack?.()}
                    >
                        <Ionicons
                            name="chevron-back"
                            size={moderateScale(22)}
                            color="#111"
                        />
                    </TouchableOpacity>

                    <View style={styles.headerCenter}>
                        <Text style={styles.headerTitle}>
                            All Properties
                        </Text>
                        <Text style={styles.headerSub}>
                            {filteredData.length} listings available
                        </Text>
                    </View>
                </View>
            </Animated.View>

            {/* Floating Filter Button */}
            <Animated.View
                style={[
                    styles.floatingFilterBtn,
                    {
                        transform: [
                            {
                                translateY: scrollY.interpolate({
                                    inputRange: [0, 50, 100],
                                    outputRange: [0, -10, -20],
                                    extrapolate: "clamp",
                                }),
                            },
                        ],
                    },
                ]}
            >
                <TouchableOpacity
                    style={styles.filterButton}
                    onPress={() => setShowFilterModal(true)}
                    activeOpacity={0.8}
                >
                    <View style={styles.filterButtonContent}>
                        <MaterialCommunityIcons
                            name="tune-vertical"
                            size={moderateScale(20)}
                            color="#FFFFFF"
                        />
                        <Text style={styles.filterButtonText}>
                            {Object.keys(activeFilters).length > 0
                                ? "Filters Active"
                                : "Filter & Sort"}
                        </Text>
                        {Object.keys(activeFilters).length > 0 && (
                            <View style={styles.filterBadge}>
                                <Text style={styles.filterBadgeText}>
                                    {Object.keys(activeFilters).length}
                                </Text>
                            </View>
                        )}
                    </View>
                </TouchableOpacity>
            </Animated.View>

            {/* Property List + Header content */}
            <AnimatedFlatList
                data={filteredData}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                    { useNativeDriver: true }
                )}
                scrollEventThrottle={16}
                ListHeaderComponent={
                    <View style={styles.listHeader}>
                        {/* 1️⃣ Offers for you */}
                        {renderPromoBannerSection()}

                        {/* 2️⃣ Search bar (offers ke baad) */}
                        <View style={{ marginTop: verticalScale(16) }}>
                            <View style={styles.searchContainer}>
                                <MaterialCommunityIcons
                                    name="magnify"
                                    size={moderateScale(20)}
                                    color="#999"
                                    style={styles.searchIcon}
                                />
                                <TextInput
                                    style={styles.searchInput}
                                    placeholder="Search properties, locations..."
                                    placeholderTextColor="#999"
                                    value={searchQuery}
                                    onChangeText={setSearchQuery}
                                />
                                {searchQuery.length > 0 && (
                                    <TouchableOpacity
                                        onPress={() => setSearchQuery("")}
                                    >
                                        <MaterialCommunityIcons
                                            name="close-circle"
                                            size={moderateScale(18)}
                                            color="#999"
                                        />
                                    </TouchableOpacity>
                                )}
                            </View>
                        </View>

                        {/* 3️⃣ Top 4 property cards */}
                        {renderTopPropertiesSection()}

                        {/* 4️⃣ Sponsored video */}
                        {renderVideoAdSection()}

                        {/* 5️⃣ Sponsored services near you */}
                        {renderSponsoredServicesStrip()}

                        {/* 6️⃣ Heading for all cards */}
                        <View style={{ marginTop: verticalScale(20) }}>
                            <Text style={styles.listHeaderTitle}>
                                All properties near you
                            </Text>
                            <Text style={styles.listHeaderSub}>
                                Browse all available listings
                            </Text>
                        </View>
                    </View>
                }
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <MaterialCommunityIcons
                            name="home-search-outline"
                            size={moderateScale(60)}
                            color="#DDD"
                        />
                        <Text style={styles.emptyText}>
                            No properties found
                        </Text>
                        <Text style={styles.emptySubText}>
                            Try adjusting your filters
                        </Text>
                    </View>
                }
            />

            {/* Filter Modal */}
            <FilterModal
                visible={showFilterModal}
                onClose={() => setShowFilterModal(false)}
                onApply={handleFilterApply}
            />
        </SafeAreaView>
    );
};

export default AllPropertiesScreen;

/* ----------------------------- Styles ---------------------------- */
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#ffffffff",
    },
    header: {
        paddingHorizontal: scale(16),
        paddingTop: verticalScale(8),
        paddingBottom: verticalScale(1),
    },
    headerTop: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: verticalScale(12),
    },
    iconBtn: {
        width: scale(40),
        height: scale(40),
        borderRadius: scale(12),
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#F5F5F5",
        elevation: 1, // only elevation
    },
    headerCenter: {
        flex: 1,
        paddingHorizontal: scale(12),
    },
    headerTitle: {
        fontSize: moderateScale(20),
        fontWeight: "700",
        color: "#111827",
        textAlign: "center",
    },
    headerSub: {
        fontSize: moderateScale(12),
        color: "#6B7280",
        marginTop: verticalScale(2),
        textAlign: "center",
    },

    /* Search */
    searchContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F5F5F5",
        borderRadius: scale(12),
        paddingHorizontal: scale(12),
        height: verticalScale(44),
        marginBottom: verticalScale(14),
    },
    searchIcon: {
        marginRight: scale(8),
    },
    searchInput: {
        flex: 1,
        fontSize: moderateScale(14),
        color: "#333",
        fontWeight: "500",
    },

    floatingFilterBtn: {
        position: "absolute",
        bottom: verticalScale(20),
        right: scale(16),
        zIndex: 100,
        elevation: 8, // only elevation
    },
    filterButton: {
        borderRadius: scale(25),
        backgroundColor: "#FF4B6E",
        overflow: "hidden",
    },
    filterButtonContent: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: scale(20),
        paddingVertical: verticalScale(12),
        borderRadius: scale(25),
    },
    filterButtonText: {
        color: "#FFFFFF",
        fontSize: moderateScale(14),
        fontWeight: "700",
        marginLeft: scale(8),
        marginRight: scale(8),
    },
    filterBadge: {
        backgroundColor: "#FFFFFF",
        borderRadius: scale(10),
        width: scale(20),
        height: scale(20),
        alignItems: "center",
        justifyContent: "center",
    },
    filterBadgeText: {
        color: "#FF4B6E",
        fontSize: moderateScale(10),
        fontWeight: "800",
    },

    listHeader: {
        paddingTop: verticalScale(4),
        paddingBottom: verticalScale(12),
    },
    listHeaderTitle: {
        fontSize: moderateScale(18),
        fontWeight: "700",
        color: "#111827",
    },
    listHeaderSub: {
        fontSize: moderateScale(12),
        color: "#6B7280",
        marginTop: verticalScale(2),
    },
    listContent: {
        paddingHorizontal: scale(16),
        paddingBottom: verticalScale(80),
    },

    /* Property card */
    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: scale(20),
        marginBottom: verticalScale(16),
        overflow: "hidden",
        elevation: 4, // Android-only, no shadow props
    },
    imageWrapper: {
        height: verticalScale(180),
        borderTopLeftRadius: scale(20),
        borderTopRightRadius: scale(20),
        overflow: "hidden",
        position: "relative",
    },
    image: {
        width: "100%",
        height: "100%",
    },
    imageOverlay: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: "40%",
        backgroundColor: "rgba(0,0,0,0.1)",
    },
    imageTopRow: {
        position: "absolute",
        top: verticalScale(12),
        left: scale(12),
        right: scale(12),
        flexDirection: "row",
        justifyContent: "space-between",
    },
    priceTag: {
        paddingHorizontal: scale(12),
        paddingVertical: verticalScale(6),
        borderRadius: scale(16),
        backgroundColor: "rgba(0,0,0,0.7)",
    },
    priceText: {
        color: "#FFFFFF",
        fontSize: moderateScale(12),
        fontWeight: "700",
    },
    heartBtn: {
        width: scale(36),
        height: scale(36),
        borderRadius: scale(18),
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(0,0,0,0.4)",
    },
    imageBottomRow: {
        position: "absolute",
        bottom: verticalScale(12),
        left: scale(12),
        right: scale(12),
        flexDirection: "row",
        justifyContent: "space-between",
    },
    propertyTypeBadge: {
        paddingHorizontal: scale(10),
        paddingVertical: verticalScale(4),
        borderRadius: scale(12),
        backgroundColor: "rgba(255, 255, 255, 0.9)",
    },
    propertyTypeText: {
        color: "#111827",
        fontSize: moderateScale(10),
        fontWeight: "700",
    },
    ratingBadge: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: scale(10),
        paddingVertical: verticalScale(4),
        borderRadius: scale(12),
        backgroundColor: "rgba(0,0,0,0.7)",
    },
    ratingText: {
        color: "#FFFFFF",
        marginLeft: scale(4),
        fontSize: moderateScale(11),
        fontWeight: "700",
    },
    cardBody: {
        paddingHorizontal: scale(16),
        paddingVertical: verticalScale(14),
    },
    cardHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: verticalScale(6),
    },
    title: {
        fontSize: moderateScale(16),
        fontWeight: "700",
        color: "#111827",
        flex: 1,
        marginRight: scale(8),
    },
    distanceBadge: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFE7EE",
        paddingHorizontal: scale(8),
        paddingVertical: verticalScale(3),
        borderRadius: scale(12),
    },
    distanceText: {
        fontSize: moderateScale(10),
        color: "#FF4B6E",
        fontWeight: "700",
        marginLeft: scale(4),
    },
    locationRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: verticalScale(10),
    },
    locationText: {
        fontSize: moderateScale(12),
        color: "#6B7280",
        marginLeft: scale(6),
        flex: 1,
    },
    featuresRow: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F8F9FA",
        borderRadius: scale(12),
        paddingVertical: verticalScale(10),
        paddingHorizontal: scale(12),
        marginBottom: verticalScale(12),
    },
    featureItem: {
        flexDirection: "row",
        alignItems: "center",
        flex: 1,
        justifyContent: "center",
    },
    featureDivider: {
        width: 1,
        height: "60%",
        backgroundColor: "#E5E7EB",
    },
    featureText: {
        fontSize: moderateScale(12),
        color: "#4B5563",
        fontWeight: "600",
        marginLeft: scale(6),
    },
    tagsRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        marginBottom: verticalScale(12),
    },
    tagChip: {
        paddingHorizontal: scale(10),
        paddingVertical: verticalScale(4),
        borderRadius: scale(12),
        backgroundColor: "#F3F4F6",
        marginRight: scale(6),
        marginBottom: verticalScale(4),
    },
    tagText: {
        fontSize: moderateScale(10),
        color: "#4B5563",
        fontWeight: "600",
    },
    moreTagChip: {
        paddingHorizontal: scale(8),
        paddingVertical: verticalScale(4),
        borderRadius: scale(12),
        backgroundColor: "#E5F0FF",
    },
    moreTagText: {
        fontSize: moderateScale(10),
        color: "#3B82F6",
        fontWeight: "600",
    },
    cardFooter: {
        flexDirection: "row",
        alignItems: "center",
    },
    outlineBtn: {
        flex: 1,
        height: verticalScale(40),
        borderRadius: scale(12),
        borderWidth: 1.5,
        borderColor: "#E5E7EB",
        alignItems: "center",
        justifyContent: "center",
        marginRight: scale(10),
    },
    outlineText: {
        fontSize: moderateScale(13),
        color: "#111827",
        fontWeight: "700",
    },
    primaryBtn: {
        flex: 1,
        height: verticalScale(40),
        borderRadius: scale(12),
        backgroundColor: "#FF4B6E",
        overflow: "hidden",
    },
    primaryBtnContent: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
    },
    primaryText: {
        fontSize: moderateScale(13),
        color: "#FFFFFF",
        fontWeight: "700",
    },

    /* Modal Styles */
    modalContainer: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        justifyContent: "flex-end",
    },
    modalContent: {
        backgroundColor: "#FFFFFF",
        borderTopLeftRadius: scale(24),
        borderTopRightRadius: scale(24),
        maxHeight: "85%",
        paddingBottom: verticalScale(20),
    },
    modalFooter: {
        flexDirection: "row",
        paddingHorizontal: scale(20),
        paddingVertical: verticalScale(12),
        paddingBottom: verticalScale(4),
        backgroundColor: "#FFFFFF",
        borderTopWidth: 1,
        borderTopColor: "#F0F0F0",
        gap: scale(12),
    },
    modalHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: scale(20),
        paddingVertical: verticalScale(16),
        borderBottomWidth: 1,
        borderBottomColor: "#F0F0F0",
    },
    modalHeaderLeft: {
        flexDirection: "row",
        alignItems: "center",
    },
    modalTitle: {
        fontSize: moderateScale(18),
        fontWeight: "700",
        color: "#111827",
        marginLeft: scale(10),
    },
    modalCloseBtn: {
        width: scale(40),
        height: scale(40),
        borderRadius: scale(20),
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#F5F5F5",
        elevation: 1,
    },
    filterSection: {
        paddingHorizontal: scale(20),
        paddingVertical: verticalScale(16),
        borderBottomWidth: 1,
        borderBottomColor: "#F0F0F0",
    },
    filterSectionTitle: {
        fontSize: moderateScale(16),
        fontWeight: "700",
        color: "#111827",
        marginBottom: verticalScale(12),
    },
    sortOptionsContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: scale(8),
    },
    sortOption: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: scale(16),
        paddingVertical: verticalScale(10),
        borderRadius: scale(12),
        borderWidth: 1.5,
        borderColor: "#E5E7EB",
        backgroundColor: "#FFFFFF",
    },
    sortOptionSelected: {
        borderColor: "#FF4B6E",
        backgroundColor: "#FFE7EE",
    },
    sortOptionText: {
        fontSize: moderateScale(13),
        color: "#6B7280",
        fontWeight: "600",
    },
    sortOptionTextSelected: {
        color: "#FF4B6E",
        fontWeight: "700",
    },
    propertyTypeContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: scale(8),
    },
    propertyTypeOption: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: scale(12),
        paddingVertical: verticalScale(10),
        borderRadius: scale(12),
        borderWidth: 1.5,
        borderColor: "#E5E7EB",
        backgroundColor: "#FFFFFF",
        flex: 1,
        minWidth: scale(100),
        justifyContent: "center",
    },
    propertyTypeOptionSelected: {
        borderColor: "#FF4B6E",
        backgroundColor: "#FF4B6E",
    },
    propertyTypeText: {
        fontSize: moderateScale(12),
        color: "#6B7280",
        fontWeight: "600",
        marginLeft: scale(6),
    },
    propertyTypeTextSelected: {
        color: "#FFFFFF",
        fontWeight: "700",
    },
    priceRangeContainer: {
        backgroundColor: "#F8F9FA",
        borderRadius: scale(16),
        padding: scale(16),
    },
    priceRangeValues: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: verticalScale(16),
    },
    priceValueBox: {
        alignItems: "center",
    },
    priceLabel: {
        fontSize: moderateScale(11),
        color: "#6B7280",
        fontWeight: "600",
        marginBottom: verticalScale(4),
    },
    priceValue: {
        fontSize: moderateScale(16),
        color: "#111827",
        fontWeight: "700",
    },
    sliderTrack: {
        height: verticalScale(6),
        backgroundColor: "#E5E7EB",
        borderRadius: scale(3),
        marginBottom: verticalScale(8),
        position: "relative",
    },
    sliderFill: {
        position: "absolute",
        left: "20%",
        right: "20%",
        height: "100%",
        backgroundColor: "#FF4B6E",
        borderRadius: scale(3),
    },
    sliderThumb: {
        position: "absolute",
        top: -verticalScale(6),
        width: scale(20),
        height: scale(20),
        borderRadius: scale(10),
        backgroundColor: "#FFFFFF",
        borderWidth: 2,
        borderColor: "#FF4B6E",
        elevation: 4, // sirf elevation
    },
    priceRangeLabels: {
        flexDirection: "row",
        justifyContent: "space-between",
    },
    priceRangeLabel: {
        fontSize: moderateScale(11),
        color: "#6B7280",
        fontWeight: "500",
    },
    amenitiesContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: scale(8),
    },
    amenityOption: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: scale(12),
        paddingVertical: verticalScale(10),
        borderRadius: scale(12),
        borderWidth: 1.5,
        borderColor: "#E5E7EB",
        backgroundColor: "#FFFFFF",
        flex: 1,
        minWidth: scale(140),
    },
    amenityOptionSelected: {
        borderColor: "#FF4B6E",
        backgroundColor: "#FF4B6E",
    },
    amenityText: {
        fontSize: moderateScale(12),
        color: "#6B7280",
        fontWeight: "600",
        marginLeft: scale(8),
    },
    amenityTextSelected: {
        color: "#FFFFFF",
        fontWeight: "700",
    },
    resetBtn: {
        flex: 1,
        height: verticalScale(50),
        borderRadius: scale(12),
        borderWidth: 1.5,
        borderColor: "#E5E7EB",
        alignItems: "center",
        justifyContent: "center",
    },
    resetBtnText: {
        fontSize: moderateScale(14),
        color: "#6B7280",
        fontWeight: "700",
    },
    applyBtn: {
        flex: 2,
        height: verticalScale(50),
        borderRadius: scale(12),
        backgroundColor: "#FF4B6E",
        overflow: "hidden",
    },
    applyBtnContent: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
    },
    applyBtnText: {
        fontSize: moderateScale(14),
        color: "#FFFFFF",
        fontWeight: "700",
        marginLeft: scale(8),
    },

    emptyContainer: {
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: verticalScale(60),
    },
    emptyText: {
        fontSize: moderateScale(16),
        color: "#999",
        fontWeight: "600",
        marginTop: verticalScale(12),
    },
    emptySubText: {
        fontSize: moderateScale(12),
        color: "#BBB",
        marginTop: verticalScale(4),
    },

    /* Promo / banner styles */
    promoSection: {
        marginTop: verticalScale(16),
    },
    promoHeaderRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: verticalScale(8),
    },
    promoTitle: {
        fontSize: moderateScale(16),
        fontWeight: "700",
        color: "#111827",
    },
    promoSub: {
        fontSize: moderateScale(12),
        color: "#6B7280",
        marginTop: verticalScale(2),
    },
    promoSponsoredPill: {
        paddingHorizontal: scale(10),
        paddingVertical: verticalScale(4),
        borderRadius: scale(999),
        backgroundColor: "#FFE7EE",
    },
    promoSponsoredText: {
        fontSize: moderateScale(10),
        color: "#FF4B6E",
        fontWeight: "700",
    },
    promoScrollContent: {
        paddingVertical: verticalScale(4),
    },
    promoCard: {
        width: scale(230),
        borderRadius: scale(18),
        padding: scale(12),
        marginRight: scale(10),
        borderWidth: 1,
    },
    promoBadge: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        paddingHorizontal: scale(8),
        paddingVertical: verticalScale(4),
        borderRadius: scale(14),
        backgroundColor: "#FFFFFF",
        marginBottom: verticalScale(8),
    },
    promoBadgeText: {
        fontSize: moderateScale(10),
        fontWeight: "700",
        marginLeft: scale(4),
    },
    promoCardTitle: {
        fontSize: moderateScale(14),
        fontWeight: "800",
        color: "#111827",
        marginBottom: verticalScale(4),
    },
    promoCardSub: {
        fontSize: moderateScale(11),
        color: "#4B5563",
    },

    /* NEW: Top 4 properties section */
    topPropertiesSection: {
        marginTop: verticalScale(10),
    },
    topPropertiesHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: verticalScale(6),
    },
    viewAllText: {
        fontSize: moderateScale(11),
        color: "#3B82F6",
        fontWeight: "600",
    },
    topPropertiesScroll: {
        paddingVertical: verticalScale(4),
    },
    topPropertyCard: {
        width: scale(180),
        borderRadius: scale(18),
        backgroundColor: "#FFFFFF",
        marginRight: scale(12),
        overflow: "hidden",
        elevation: 3,
    },
    topPropertyImage: {
        width: "100%",
        height: verticalScale(90),
    },
    topPropertyBody: {
        padding: scale(10),
    },
    topPropertyTitle: {
        fontSize: moderateScale(13),
        fontWeight: "700",
        color: "#111827",
    },
    topPropertyPrice: {
        fontSize: moderateScale(12),
        color: "#FF4B6E",
        fontWeight: "700",
        marginTop: verticalScale(2),
    },
    topPropertyMetaRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: verticalScale(4),
    },
    topPropertyMetaItem: {
        flexDirection: "row",
        alignItems: "center",
    },
    topPropertyMetaText: {
        fontSize: moderateScale(10),
        color: "#6B7280",
        marginLeft: scale(3),
    },

    /* Video ad section */
    videoAdSection: {
        marginTop: verticalScale(16),
    },
    videoAdTagRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: verticalScale(8),
    },
    videoTagPill: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: scale(10),
        paddingVertical: verticalScale(4),
        borderRadius: scale(999),
        backgroundColor: "#FFF1F3",
    },
    videoTagText: {
        fontSize: moderateScale(10),
        color: "#FF4B6E",
        fontWeight: "700",
        marginLeft: scale(4),
    },
    videoDuration: {
        fontSize: moderateScale(11),
        color: "#6B7280",
        fontWeight: "600",
    },
    videoAdCard: {
        flexDirection: "row",
        alignItems: "center",
        borderRadius: scale(18),
        backgroundColor: "#111827",
        paddingHorizontal: scale(14),
        paddingVertical: verticalScale(14),
        elevation: 3,
    },
    videoLeft: {
        flex: 1,
        paddingRight: scale(10),
    },
    videoTitle: {
        fontSize: moderateScale(14),
        fontWeight: "800",
        color: "#FFFFFF",
        marginBottom: verticalScale(4),
    },
    videoSub: {
        fontSize: moderateScale(11),
        color: "rgba(255,255,255,0.8)",
    },
    videoThumb: {
        width: scale(52),
        height: scale(52),
        borderRadius: scale(26),
        borderWidth: 2,
        borderColor: "#FFFFFF",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#FF4B6E",
    },

    /* Sponsored services strip */
    sponsoredStrip: {
        marginTop: verticalScale(18),
    },
    sponsoredStripHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: verticalScale(6),
    },
    sponsoredStripTitle: {
        fontSize: moderateScale(13),
        color: "#4B5563",
        fontWeight: "600",
        marginLeft: scale(6),
    },
    sponsoredStripLink: {
        fontSize: moderateScale(11),
        color: "#3B82F6",
        fontWeight: "600",
    },
    sponsoredScrollContent: {
        paddingVertical: verticalScale(4),
    },
    sponsoredCard: {
        width: scale(140),
        borderRadius: scale(14),
        paddingHorizontal: scale(10),
        paddingVertical: verticalScale(10),
        backgroundColor: "#FFFFFF",
        marginRight: scale(10),
        elevation: 2,
    },
    sponsoredIconWrapper: {
        width: scale(32),
        height: scale(32),
        borderRadius: scale(16),
        alignItems: "center",
        justifyContent: "center",
        marginBottom: verticalScale(6),
    },
    sponsoredTitle: {
        fontSize: moderateScale(12),
        color: "#111827",
        fontWeight: "700",
    },
    sponsoredTag: {
        fontSize: moderateScale(10),
        color: "#6B7280",
        marginTop: verticalScale(2),
    },
});
