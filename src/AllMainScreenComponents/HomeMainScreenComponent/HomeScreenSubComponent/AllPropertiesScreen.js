import React, { useMemo } from "react";
import {
    SafeAreaView,
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Image,
    StatusBar,
} from "react-native";
import {
    scale,
    verticalScale,
    moderateScale,
} from "react-native-size-matters";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import Ionicons from "react-native-vector-icons/Ionicons";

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
        tags: ["AC", "WiFi", "Laundry"],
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
        tags: ["Furnished", "Parking", "Balcony"],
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
        tags: ["AC", "WiFi"],
    },
];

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

                <View style={styles.ratingBadge}>
                    <MaterialCommunityIcons
                        name="star"
                        size={moderateScale(14)}
                        color="#FFD700"
                    />
                    <Text style={styles.ratingText}>{item.rating}</Text>
                </View>
            </View>

            {/* Details */}
            <View style={styles.cardBody}>
                <Text numberOfLines={1} style={styles.title}>
                    {item.title}
                </Text>

                <View style={styles.locationRow}>
                    <Ionicons
                        name="location-sharp"
                        size={moderateScale(14)}
                        color="#777"
                    />
                    <Text numberOfLines={1} style={styles.locationText}>
                        {item.locality} • {item.distance}
                    </Text>
                </View>

                {/* Tags */}
                <View style={styles.tagsRow}>
                    {item.tags?.map((t) => (
                        <View key={t} style={styles.tagChip}>
                            <Text style={styles.tagText}>{t}</Text>
                        </View>
                    ))}
                </View>

                {/* Buttons */}
                <View style={styles.cardFooter}>
                    <TouchableOpacity style={styles.outlineBtn}>
                        <Text style={styles.outlineText}>View Details</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.primaryBtn}>
                        <Text style={styles.primaryText}>Book Now</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </TouchableOpacity>
    );
};

/* ---------------------- Main Screen Component -------------------- */
const AllPropertiesScreen = ({ navigation }) => {
    const data = useMemo(() => PROPERTIES, []);

    const renderItem = ({ item }) => (
        <PropertyCard
            item={item}
            onPress={() =>
                navigation?.navigate?.("PropertyDetails", { propertyId: item.id })
            }
        />
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />

            {/* Header */}
            <View style={styles.header}>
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
                    <Text style={styles.headerTitle}>Featured Properties</Text>
                    <Text style={styles.headerSub}>All listings near you</Text>
                </View>

                <TouchableOpacity style={styles.iconBtn}>
                    <MaterialCommunityIcons
                        name="tune-vertical"
                        size={moderateScale(22)}
                        color="#111"
                    />
                </TouchableOpacity>
            </View>

            {/* Small sort/filter row */}
            <View style={styles.filterRow}>
                <View style={styles.filterChip}>
                    <MaterialCommunityIcons
                        name="sort"
                        size={moderateScale(16)}
                        color="#FF4B6E"
                    />
                    <Text style={styles.filterChipText}>Sort by price</Text>
                </View>
                <View style={styles.filterChipLight}>
                    <MaterialCommunityIcons
                        name="map-marker-distance"
                        size={moderateScale(16)}
                        color="#555"
                    />
                    <Text style={styles.filterChipTextLight}>Nearest first</Text>
                </View>
            </View>

            {/* List */}
            <FlatList
                data={data}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
            />
        </SafeAreaView>
    );
};

export default AllPropertiesScreen;

/* ----------------------------- Styles ---------------------------- */
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F7F8FC",
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: scale(16),
        paddingTop: verticalScale(8),
        paddingBottom: verticalScale(6),
    },
    iconBtn: {
        width: scale(34),
        height: scale(34),
        borderRadius: scale(17),
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#FFFFFF",
        elevation: 2,
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 2 },
    },
    headerCenter: {
        flex: 1,
        paddingHorizontal: scale(10),
    },
    headerTitle: {
        fontSize: moderateScale(16),
        fontWeight: "700",
        color: "#111827",
    },
    headerSub: {
        fontSize: moderateScale(11),
        color: "#6B7280",
        marginTop: verticalScale(2),
    },
    filterRow: {
        flexDirection: "row",
        paddingHorizontal: scale(16),
        marginTop: verticalScale(4),
        marginBottom: verticalScale(4),
    },
    filterChip: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFE7EE",
        paddingHorizontal: scale(10),
        paddingVertical: verticalScale(4),
        borderRadius: scale(20),
        marginRight: scale(8),
    },
    filterChipLight: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#E5F0FF",
        paddingHorizontal: scale(10),
        paddingVertical: verticalScale(4),
        borderRadius: scale(20),
    },
    filterChipText: {
        marginLeft: scale(5),
        fontSize: moderateScale(11),
        color: "#FF4B6E",
        fontWeight: "600",
    },
    filterChipTextLight: {
        marginLeft: scale(5),
        fontSize: moderateScale(11),
        color: "#374151",
        fontWeight: "500",
    },
    listContent: {
        paddingHorizontal: scale(16),
        paddingBottom: verticalScale(16),
    },
    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: scale(18),
        marginBottom: verticalScale(14),
        overflow: "hidden",
        elevation: 3,
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 3 },
    },
    imageWrapper: {
        borderTopLeftRadius: scale(18),
        borderTopRightRadius: scale(18),
        overflow: "hidden",
    },
    image: {
        width: "100%",
        height: verticalScale(150),
    },
    priceTag: {
        position: "absolute",
        top: verticalScale(10),
        left: scale(10),
        paddingHorizontal: scale(10),
        paddingVertical: verticalScale(4),
        borderRadius: scale(16),
        backgroundColor: "rgba(0,0,0,0.65)",
    },
    priceText: {
        color: "#FFFFFF",
        fontSize: moderateScale(12),
        fontWeight: "600",
    },
    heartBtn: {
        position: "absolute",
        top: verticalScale(10),
        right: scale(10),
        width: scale(30),
        height: scale(30),
        borderRadius: scale(15),
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(0,0,0,0.4)",
    },
    ratingBadge: {
        position: "absolute",
        bottom: verticalScale(10),
        right: scale(10),
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: scale(8),
        paddingVertical: verticalScale(3),
        borderRadius: scale(16),
        backgroundColor: "rgba(0,0,0,0.6)",
    },
    ratingText: {
        color: "#FFFFFF",
        marginLeft: scale(4),
        fontSize: moderateScale(11),
        fontWeight: "600",
    },
    cardBody: {
        paddingHorizontal: scale(14),
        paddingVertical: verticalScale(10),
    },
    title: {
        fontSize: moderateScale(15),
        fontWeight: "700",
        color: "#111827",
    },
    locationRow: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: verticalScale(4),
    },
    locationText: {
        fontSize: moderateScale(11),
        color: "#6B7280",
        marginLeft: scale(4),
        flex: 1,
    },
    tagsRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        marginTop: verticalScale(8),
    },
    tagChip: {
        paddingHorizontal: scale(8),
        paddingVertical: verticalScale(3),
        borderRadius: scale(14),
        backgroundColor: "#F3F4F6",
        marginRight: scale(6),
        marginBottom: verticalScale(4),
    },
    tagText: {
        fontSize: moderateScale(10),
        color: "#4B5563",
        fontWeight: "500",
    },
    cardFooter: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: verticalScale(10),
    },
    outlineBtn: {
        flex: 1,
        height: verticalScale(34),
        borderRadius: scale(18),
        borderWidth: 1,
        borderColor: "#E5E7EB",
        alignItems: "center",
        justifyContent: "center",
        marginRight: scale(8),
    },
    outlineText: {
        fontSize: moderateScale(12),
        color: "#111827",
        fontWeight: "600",
    },
    primaryBtn: {
        flex: 1,
        height: verticalScale(34),
        borderRadius: scale(18),
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#FF4B6E",
        marginLeft: scale(2),
    },
    primaryText: {
        fontSize: moderateScale(12),
        color: "#FFFFFF",
        fontWeight: "700",
    },
});
