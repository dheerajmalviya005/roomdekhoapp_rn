import React, { useMemo, useRef, useState } from "react";
import {
    SafeAreaView,
    View,
    Text,
    TextInput,
    TouchableOpacity,
    FlatList,
    StyleSheet,
    StatusBar,
    Animated,
    Modal,
    ImageBackground,
    Image,
    Platform,
} from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import LinearGradient from "react-native-linear-gradient";
import { useTheme } from "../../../Constant/theme";
import avatar from '../../../Assets/Images/download (2).jpg'
const NOW = Date.now();
const mins = (m) => new Date(NOW - m * 60 * 1000).toISOString();

const MOCK = [
    { id: "c1", name: "Accommodation Support", avatar: null, lastMsg: "We've confirmed your viewing for Friday 3 PM.", lastAt: mins(8), unread: 2, typing: false, online: true, pinned: true, label: "Team" },
    { id: "c2", name: "Landlord • Mr. Patel", avatar: null, lastMsg: "Great. I'll share the tenancy docs shortly.", lastAt: mins(42), unread: 0, typing: true, online: true, pinned: false, label: "Landlord" },
    { id: "c3", name: "Booking • UL Finance", avatar: null, lastMsg: "Refund has been processed. It'll reflect in 2–3 days.", lastAt: mins(160), unread: 0, typing: false, online: false, pinned: false, label: "Payments" },
    { id: "c4", name: "Maintenance Desk", avatar: null, lastMsg: "Can you send a short video of the issue?", lastAt: mins(6), unread: 3, typing: false, online: true, pinned: true, label: "Maintenance" },
    { id: "c5", name: "Landlord • Ms. Turner", avatar: null, lastMsg: "Noted. See you tomorrow!", lastAt: mins(1200), unread: 0, typing: false, online: false, pinned: false, label: "Landlord" },
];

const fmtTime = (iso) => {
    if (!iso) return "—";
    const d = new Date(iso);
    const now = new Date();
    const sameDay = d.toDateString() === now.toDateString();
    if (sameDay) {
        const hh = d.getHours();
        const mm = String(d.getMinutes()).padStart(2, "0");
        const ap = hh >= 12 ? "PM" : "AM";
        const hh12 = hh % 12 || 12;
        return `${hh12}:${mm} ${ap}`;
    }
    const dd = String(d.getDate()).padStart(2, "0");
    const mo = d.toLocaleString("default", { month: "short" });
    return `${dd} ${mo}`;
};

const WALLPAPERS = [
    { id: "w1", name: "Ocean Mist", uri: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200&auto=format" },
    { id: "w2", name: "Emerald Hills", uri: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1200&auto=format" },
    { id: "w3", name: "Sunset Glow", uri: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?q=80&w=1200&auto=format" },
    { id: "w4", name: "Midnight Sky", uri: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?q=80&w=1200&auto=format" },
    { id: "w5", name: "City Lights", uri: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?q=80&w=1200&auto=format" },
    { id: "w6", name: "Royal Purple", uri: "https://images.unsplash.com/photo-1496307042754-b4aa456c4a2d?q=80&w=1200&auto=format" },
    { id: "w7", name: "Blush Clouds", uri: "https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=1200&auto=format" },
    { id: "w8", name: "Soft Slate", uri: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=1200&auto=format" },
    { id: "w9", name: "Coffee Grain", uri: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=1200&auto=format" },
    { id: "w10", name: "Abstract Wave", uri: "https://images.unsplash.com/photo-1496307042754-41f2d7c38a30?q=80&w=1200&auto=format" },
];

// Premium shadow configurations
const SHADOWS = {
    soft: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 3,
    },
    medium: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.12,
        shadowRadius: 12,
        elevation: 6,
    },
    elevated: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.15,
        shadowRadius: 16,
        elevation: 10,
    },
    glow: (color) => ({
        shadowColor: color,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.35,
        shadowRadius: 12,
        elevation: 8,
    }),
};

export default function ChatsListScreen({ navigation }) {
    const { theme: T, themeName } = useTheme();
    const isDark = themeName === "dark";

    const [query, setQuery] = useState("");
    const [tab, setTab] = useState("all");
    const [chats, setChats] = useState(MOCK);
    const S = (v) => String(v ?? "");
    const DEFAULT_BG = T.onPrimary;
    const [wallModal, setWallModal] = useState(false);
    const [bgImage, setBgImage] = useState(null);

    const filtered = useMemo(() => {
        let list = [...chats];

        const q = S(query).trim().toLowerCase();
        if (q) {
            list = list.filter((c) =>
                S(c.name).toLowerCase().includes(q) ||
                S(c.lastMsg).toLowerCase().includes(q) ||
                S(c.label).toLowerCase().includes(q)
            );
        }

        const tabSafe = tab || "all";
        if (tabSafe === "unread") list = list.filter((c) => Number(c.unread) > 0);
        if (tabSafe === "pinned") list = list.filter((c) => !!c.pinned);

        list.sort((a, b) => Number(b.pinned) - Number(a.pinned));
        list.sort((a, b) => new Date(b.lastAt || 0) - new Date(a.lastAt || 0));
        return list;
    }, [chats, query, tab]);


    const onOpenChat = (item) => {
        if (item.unread) {
            setChats((prev) => prev.map((c) => (c.id === item.id ? { ...c, unread: 0 } : c)));
        }
        navigation?.navigate?.("ChatScreen", { peer: item });
    };

    const togglePin = (id) =>
        setChats((prev) => prev.map((c) => (c.id === id ? { ...c, pinned: !c.pinned } : c)));

    const swipeAnim = useRef(new Animated.Value(0)).current;
    const slideLeft = swipeAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0, -scale(18)],
    });

    const applyWallpaper = (w) => {
        setBgImage({ uri: w.uri, name: w.name });
        setWallModal(false);
    };

    // Gradient colors for different elements
    const primaryGradient = ["#6366F1", "#8B5CF6"];
    const accentGradient = ["#F59E0B", "#EF4444"];

    return (
        <View style={{ flex: 1 }}>
            {bgImage ? (
                <>
                    <ImageBackground source={{ uri: bgImage.uri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
                    <View style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(0,0,0,0.25)" }]} />
                </>
            ) : null}

            <SafeAreaView style={{ flex: 1, backgroundColor: bgImage ? "transparent" : DEFAULT_BG }}>
                <StatusBar
                    barStyle={themeName === "dark" ? "light-content" : "dark-content"}
                    backgroundColor="transparent"
                    translucent
                />

                {/* Premium Header */}
                <View style={[styles.header, { backgroundColor: "transparent" }]}>
                    <View>
                        <Text style={[styles.headerTitle, { color: T.onBackground }]}>Chats</Text>
                        <Text style={[styles.headerSubtitle, { color: T.muted }]}>
                            {filtered.length} conversation{filtered.length !== 1 ? 's' : ''}
                        </Text>
                    </View>

                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                        {/* Wallpaper Icon with Gradient Background */}
                        <TouchableOpacity
                            style={[styles.hIconWrapper, SHADOWS.medium]}
                            onPress={() => setWallModal(true)}
                            activeOpacity={0.8}
                        >
                            <LinearGradient
                                colors={isDark ? ["#374151", "#1F2937"] : ["#F3F4F6", "#E5E7EB"]}
                                style={styles.hIconGradient}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                            >
                                <MaterialCommunityIcons name="image-multiple" size={moderateScale(18)} color={T.onBackground} />
                            </LinearGradient>
                        </TouchableOpacity>

                        {/* Support Icon with Accent Gradient */}
                        <TouchableOpacity
                            style={[styles.hIconWrapper, SHADOWS.glow(primaryGradient[0]), { marginLeft: scale(10) }]}
                            onPress={() => navigation?.navigate?.("CreateTicketScreen")}
                            activeOpacity={0.8}
                        >
                            <LinearGradient
                                colors={primaryGradient}
                                style={styles.hIconGradient}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                            >
                                <MaterialCommunityIcons name="lifebuoy" size={moderateScale(18)} color="#FFFFFF" />
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={{ paddingHorizontal: scale(16) }}>
                    {/* Premium Search Bar */}
                    <View style={[
                        styles.searchRow,
                        {
                            backgroundColor: isDark ? "rgba(30,35,50,0.95)" : "#FFFFFF",
                            borderColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
                        },
                        SHADOWS.medium,
                    ]}>
                        <MaterialCommunityIcons name="magnify" size={moderateScale(20)} color={T.muted} style={{ marginRight: scale(10) }} />
                        <TextInput
                            value={query}
                            onChangeText={(t) => setQuery(S(t))}
                            placeholder="Search users, teams, messages…"
                            placeholderTextColor={T.muted}
                            style={[styles.searchInput, { color: T.onBackground }]}
                        />
                        {query ? (
                            <TouchableOpacity
                                onPress={() => setQuery("")}
                                style={styles.clearButton}
                            >
                                <MaterialCommunityIcons name="close-circle" size={moderateScale(18)} color={T.muted} />
                            </TouchableOpacity>
                        ) : null}
                    </View>

                    {/* Premium Filter Chips */}
                    <View style={styles.chipsContainer}>
                        {[
                            { id: "all", label: "All", icon: "message-text-outline" },
                            { id: "unread", label: "Unread", icon: "email-mark-as-unread" },
                        ].map((t) => {
                            const active = t.id === tab;
                            return (
                                <TouchableOpacity
                                    key={t.id}
                                    onPress={() => setTab(t.id)}
                                    activeOpacity={0.8}
                                    style={[
                                        styles.chipWrapper,
                                        active && SHADOWS.glow(primaryGradient[0]),
                                    ]}
                                >
                                    {active ? (
                                        <LinearGradient
                                            colors={primaryGradient}
                                            style={styles.chipActive}
                                            start={{ x: 0, y: 0 }}
                                            end={{ x: 1, y: 1 }}
                                        >
                                            <MaterialCommunityIcons name={t.icon} size={moderateScale(14)} color="#FFFFFF" style={{ marginRight: scale(4) }} />
                                            <Text style={styles.chipActiveText}>{t.label}</Text>
                                        </LinearGradient>
                                    ) : (
                                        <View style={[
                                            styles.chipInactive,
                                            {
                                                backgroundColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.04)",
                                                borderColor: isDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.08)",
                                            }
                                        ]}>
                                            <MaterialCommunityIcons name={t.icon} size={moderateScale(14)} color={T.muted} style={{ marginRight: scale(4) }} />
                                            <Text style={[styles.chipInactiveText, { color: T.muted }]}>{t.label}</Text>
                                        </View>
                                    )}
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </View>

                <FlatList
                    data={useMemo(() => filtered, [filtered])}
                    keyExtractor={(i) => i.id}
                    contentContainerStyle={{ paddingVertical: verticalScale(12), paddingHorizontal: scale(16) }}
                    ItemSeparatorComponent={() => <View style={{ height: verticalScale(10) }} />}
                    showsVerticalScrollIndicator={false}
                    renderItem={({ item, index }) => (
                        <Animated.View style={[{ transform: [{ translateX: slideLeft }] }]}>
                            <TouchableOpacity
                                onPress={() => onOpenChat(item)}
                                onLongPress={() => togglePin(item.id)}
                                activeOpacity={0.85}
                                style={[
                                    styles.tile,
                                    {
                                        backgroundColor: isDark ? "rgba(255,255,255,0.06)" : "#FFFFFF",
                                        borderColor: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.05)",
                                    },
                                    item.pinned && styles.tilePinned,
                                    SHADOWS.medium,
                                ]}
                            >

                                <View style={styles.avatarContainer}>
                                    {item.online ? (
                                        <LinearGradient
                                            colors={["#10B981", "#34D399"]}
                                            style={styles.avatarRing}
                                            start={{ x: 0, y: 0 }}
                                            end={{ x: 1, y: 1 }}
                                        >
                                            <View style={[styles.avatarInner, { backgroundColor: isDark ? "#1F2937" : "#FFFFFF" }]}>
                                                <Image
                                                    source={item?.avatar ? { uri: item.avatar } : avatar}
                                                    style={styles.avatarImg}
                                                    resizeMode="cover"
                                                />
                                            </View>
                                        </LinearGradient>
                                    ) : (
                                        <View style={[styles.avatarWrapper, { borderColor: isDark ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.08)" }]}>
                                            <Image
                                                source={item?.avatar ? { uri: item.avatar } : avatar}
                                                style={styles.avatarImg}
                                                resizeMode="cover"
                                            />
                                        </View>
                                    )}
                                    {item.online && (
                                        <View style={[styles.onlineDot, SHADOWS.glow("#10B981")]}>
                                            <View style={styles.onlineDotInner} />
                                        </View>
                                    )}
                                </View>

                                {/* Chat Content */}
                                <View style={styles.chatContent}>
                                    <View style={styles.chatHeader}>
                                        <Text style={[styles.name, { color: T.onBackground }]} numberOfLines={1}>
                                            {item.name}
                                        </Text>
                                        <Text style={[styles.timestamp, { color: item.unread ? T.primary : T.muted }]}>
                                            {fmtTime(item.lastAt)}
                                        </Text>
                                    </View>

                                    <View style={styles.chatPreview}>
                                        {item.typing ? (
                                            <View style={styles.typingContainer}>
                                                <View style={[styles.typingDot, { backgroundColor: T.primary }]} />
                                                <View style={[styles.typingDot, styles.typingDotDelay1, { backgroundColor: T.primary }]} />
                                                <View style={[styles.typingDot, styles.typingDotDelay2, { backgroundColor: T.primary }]} />
                                                <Text style={[styles.typingText, { color: T.primary }]}>typing</Text>
                                            </View>
                                        ) : (
                                            <Text
                                                numberOfLines={1}
                                                style={[
                                                    styles.lastMessage,
                                                    {
                                                        color: item.unread ? T.onBackground : T.muted,
                                                        fontWeight: item.unread ? "600" : "400",
                                                    }
                                                ]}
                                            >
                                                {item.lastMsg || "—"}
                                            </Text>
                                        )}

                                        {/* Unread Badge or Label */}
                                        {item.unread ? (
                                            <LinearGradient
                                                colors={primaryGradient}
                                                style={[styles.unreadBadge, SHADOWS.glow(primaryGradient[0])]}
                                                start={{ x: 0, y: 0 }}
                                                end={{ x: 1, y: 1 }}
                                            >
                                                <Text style={styles.unreadText}>{item.unread}</Text>
                                            </LinearGradient>
                                        ) : (
                                            <View style={[styles.labelBadge, { backgroundColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(99,102,241,0.08)" }]}>
                                                <Text style={[styles.labelText, { color: T.primary }]}>{item.label}</Text>
                                            </View>
                                        )}
                                    </View>
                                </View>
                            </TouchableOpacity>
                        </Animated.View>
                    )}
                    onScrollBeginDrag={() => {
                        Animated.timing(swipeAnim, { toValue: 1, duration: 120, useNativeDriver: true }).start(() =>
                            Animated.timing(swipeAnim, { toValue: 0, duration: 120, useNativeDriver: true }).start()
                        );
                    }}
                />

                {/* Premium Wallpaper Modal */}
                <Modal visible={wallModal} transparent animationType="fade" onRequestClose={() => setWallModal(false)}>
                    <View style={styles.modalOverlay}>
                        <View style={[styles.modalContent, SHADOWS.elevated]}>
                            {/* Modal Header */}
                            <LinearGradient
                                colors={isDark ? ["#1F2937", "#111827"] : ["#F9FAFB", "#F3F4F6"]}
                                style={styles.modalHeader}
                            >
                                <View>
                                    <Text style={[styles.modalTitle, { color: isDark ? "#FFFFFF" : "#111827" }]}>
                                        Choose Theme
                                    </Text>
                                    <Text style={[styles.modalSubtitle, { color: isDark ? "#9CA3AF" : "#6B7280" }]}>
                                        Personalize your chat background
                                    </Text>
                                </View>
                                <TouchableOpacity
                                    onPress={() => setWallModal(false)}
                                    style={[styles.modalCloseBtn, { backgroundColor: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.05)" }]}
                                >
                                    <MaterialCommunityIcons name="close" size={moderateScale(18)} color={isDark ? "#FFFFFF" : "#374151"} />
                                </TouchableOpacity>
                            </LinearGradient>

                            {/* Reset Option */}
                            {bgImage && (
                                <TouchableOpacity
                                    onPress={() => { setBgImage(null); setWallModal(false); }}
                                    style={[styles.resetButton, { borderColor: isDark ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.1)" }]}
                                >
                                    <MaterialCommunityIcons name="refresh" size={moderateScale(16)} color={T.primary} />
                                    <Text style={[styles.resetText, { color: T.primary }]}>Reset to Default</Text>
                                </TouchableOpacity>
                            )}

                            <FlatList
                                data={WALLPAPERS}
                                keyExtractor={(i) => i.id}
                                numColumns={2}
                                contentContainerStyle={{ padding: scale(12) }}
                                columnWrapperStyle={{ justifyContent: "space-between", marginBottom: scale(12) }}
                                showsVerticalScrollIndicator={false}
                                renderItem={({ item }) => (
                                    <TouchableOpacity
                                        onPress={() => applyWallpaper(item)}
                                        activeOpacity={0.85}
                                        style={[styles.wallpaperItem, SHADOWS.medium]}
                                    >
                                        <Image source={{ uri: item.uri }} style={styles.wallpaperImage} />
                                        <LinearGradient
                                            colors={["transparent", "rgba(0,0,0,0.7)"]}
                                            style={styles.wallpaperOverlay}
                                        >
                                            <Text style={styles.wallpaperName} numberOfLines={1}>
                                                {item.name}
                                            </Text>
                                        </LinearGradient>
                                        {bgImage?.uri === item.uri && (
                                            <View style={[styles.selectedIndicator, SHADOWS.glow(primaryGradient[0])]}>
                                                <LinearGradient
                                                    colors={primaryGradient}
                                                    style={styles.selectedInner}
                                                >
                                                    <MaterialCommunityIcons name="check" size={moderateScale(14)} color="#FFFFFF" />
                                                </LinearGradient>
                                            </View>
                                        )}
                                    </TouchableOpacity>
                                )}
                            />
                        </View>
                    </View>
                </Modal>
            </SafeAreaView>
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        paddingHorizontal: scale(16),
        paddingTop: verticalScale(12),
        paddingBottom: verticalScale(8),
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    headerTitle: {
        fontSize: moderateScale(26),
        fontWeight: "800",
        letterSpacing: -0.5,
    },
    headerSubtitle: {
        fontSize: moderateScale(12),
        fontWeight: "500",
        marginTop: verticalScale(2),
    },
    hIconWrapper: {
        borderRadius: scale(12),
        overflow: "hidden",
    },
    hIconGradient: {
        width: scale(40),
        height: scale(40),
        alignItems: "center",
        justifyContent: "center",
    },

    searchRow: {
        marginTop: verticalScale(12),
        height: verticalScale(52),
        borderRadius: scale(16),
        borderWidth: 1.5,
        paddingHorizontal: scale(16),
        flexDirection: "row",
        alignItems: "center",
    },
    searchInput: {
        flex: 1,
        fontWeight: "500",
        fontSize: moderateScale(14),
        letterSpacing: 0.2,
    },
    clearButton: {
        padding: scale(6),
        marginLeft: scale(8),
    },

    chipsContainer: {
        flexDirection: "row",
        marginTop: verticalScale(14),
        marginBottom: verticalScale(4),
    },
    chipWrapper: {
        marginRight: scale(10),
        borderRadius: scale(22),
        overflow: "hidden",
    },
    chipActive: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: scale(14),
        paddingVertical: verticalScale(10),
    },
    chipActiveText: {
        color: "#FFFFFF",
        fontWeight: "700",
        fontSize: moderateScale(12),
    },
    chipInactive: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: scale(14),
        paddingVertical: verticalScale(10),
        borderRadius: scale(22),
        borderWidth: 1,
    },
    chipInactiveText: {
        fontWeight: "600",
        fontSize: moderateScale(12),
    },

    tile: {
        padding: scale(14),
        flexDirection: "row",
        alignItems: "center",
        borderRadius: scale(16),
        borderWidth: 1,
        position: "relative",
        overflow: "hidden",
    },
    tilePinned: {
        borderLeftWidth: scale(3),
        borderLeftColor: "#F59E0B",
    },
    pinnedIndicator: {
        position: "absolute",
        top: scale(8),
        right: scale(8),
        width: scale(20),
        height: scale(20),
        borderRadius: scale(10),
        alignItems: "center",
        justifyContent: "center",
    },

    avatarContainer: {
        marginRight: scale(12),
        position: "relative",
    },
    avatarRing: {
        width: scale(52),
        height: scale(52),
        borderRadius: scale(26),
        padding: scale(2),
    },
    avatarInner: {
        flex: 1,
        borderRadius: scale(24),
        padding: scale(1),
        overflow: "hidden",
    },
    avatarWrapper: {
        width: scale(52),
        height: scale(52),
        borderRadius: scale(26),
        borderWidth: 2,
        padding: scale(1),
        overflow: "hidden",
    },
    avatarImg: {
        width: "100%",
        height: "100%",
        borderRadius: scale(24),
    },
    onlineDot: {
        position: "absolute",
        right: scale(0),
        bottom: scale(0),
        width: scale(16),
        height: scale(16),
        borderRadius: scale(8),
        backgroundColor: "#FFFFFF",
        alignItems: "center",
        justifyContent: "center",
    },
    onlineDotInner: {
        width: scale(10),
        height: scale(10),
        borderRadius: scale(5),
        backgroundColor: "#10B981",
    },

    chatContent: {
        flex: 1,
    },
    chatHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: verticalScale(4),
    },
    name: {
        fontWeight: "700",
        fontSize: moderateScale(15),
        flex: 1,
        marginRight: scale(8),
    },
    timestamp: {
        fontWeight: "600",
        fontSize: moderateScale(11),
    },

    chatPreview: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    lastMessage: {
        fontSize: moderateScale(13),
        flex: 1,
        marginRight: scale(8),
    },
    typingContainer: {
        flexDirection: "row",
        alignItems: "center",
        flex: 1,
    },
    typingDot: {
        width: scale(5),
        height: scale(5),
        borderRadius: scale(2.5),
        marginRight: scale(3),
        opacity: 0.7,
    },
    typingDotDelay1: {
        opacity: 0.5,
    },
    typingDotDelay2: {
        opacity: 0.3,
    },
    typingText: {
        fontSize: moderateScale(12),
        fontWeight: "500",
        marginLeft: scale(4),
        fontStyle: "italic",
    },

    unreadBadge: {
        minWidth: scale(22),
        height: scale(22),
        borderRadius: scale(11),
        paddingHorizontal: scale(6),
        alignItems: "center",
        justifyContent: "center",
    },
    unreadText: {
        color: "#FFFFFF",
        fontWeight: "800",
        fontSize: moderateScale(11),
    },
    labelBadge: {
        paddingHorizontal: scale(8),
        paddingVertical: verticalScale(3),
        borderRadius: scale(8),
    },
    labelText: {
        fontSize: moderateScale(10),
        fontWeight: "600",
    },

    // Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.6)",
        alignItems: "center",
        justifyContent: "center",
    },
    modalContent: {
        width: "92%",
        maxHeight: "80%",
        borderRadius: scale(20),
        backgroundColor: "#1F2937",
        overflow: "hidden",
    },
    modalHeader: {
        padding: scale(16),
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        borderBottomWidth: 1,
        borderBottomColor: "rgba(255,255,255,0.1)",
    },
    modalTitle: {
        fontWeight: "800",
        fontSize: moderateScale(18),
    },
    modalSubtitle: {
        fontSize: moderateScale(12),
        marginTop: verticalScale(2),
    },
    modalCloseBtn: {
        width: scale(36),
        height: scale(36),
        borderRadius: scale(12),
        alignItems: "center",
        justifyContent: "center",
    },
    resetButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        marginHorizontal: scale(12),
        marginTop: scale(12),
        paddingVertical: verticalScale(10),
        borderRadius: scale(10),
        borderWidth: 1,
        borderStyle: "dashed",
    },
    resetText: {
        fontWeight: "600",
        fontSize: moderateScale(13),
        marginLeft: scale(6),
    },

    wallpaperItem: {
        width: "48%",
        aspectRatio: 1.3,
        borderRadius: scale(14),
        overflow: "hidden",
        backgroundColor: "#000",
    },
    wallpaperImage: {
        width: "100%",
        height: "100%",
    },
    wallpaperOverlay: {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        paddingVertical: scale(10),
        paddingHorizontal: scale(12),
    },
    wallpaperName: {
        color: "#FFFFFF",
        fontWeight: "700",
        fontSize: moderateScale(12),
    },
    selectedIndicator: {
        position: "absolute",
        top: scale(8),
        right: scale(8),
        borderRadius: scale(12),
    },
    selectedInner: {
        width: scale(24),
        height: scale(24),
        borderRadius: scale(12),
        alignItems: "center",
        justifyContent: "center",
    },
});
