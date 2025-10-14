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
} from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { useTheme } from "../../../Constant/theme";
import avatar from '../../../Assets/Images/download (2).jpg'

const NOW = Date.now();
const mins = (m) => new Date(NOW - m * 60 * 1000).toISOString();

const MOCK = [
    { id: "c1", name: "Accommodation Support", avatar: null, lastMsg: "We’ve confirmed your viewing for Friday 3 PM.", lastAt: mins(8), unread: 2, typing: false, online: true, pinned: true, label: "Team" },
    { id: "c2", name: "Landlord • Mr. Patel", avatar: null, lastMsg: "Great. I’ll share the tenancy docs shortly.", lastAt: mins(42), unread: 0, typing: true, online: true, pinned: false, label: "Landlord" },
    { id: "c3", name: "Booking • UL Finance", avatar: null, lastMsg: "Refund has been processed. It’ll reflect in 2–3 days.", lastAt: mins(160), unread: 0, typing: false, online: false, pinned: false, label: "Payments" },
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

export default function ChatsListScreen({ navigation }) {
    const { theme: T, themeName } = useTheme();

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
        navigation?.navigate?.("DetailChatScreen", { peer: item });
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

    return (
        <View style={{ flex: 1 }}>
            {bgImage ? (
                <>
                    <ImageBackground source={{ uri: bgImage.uri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
                    <View style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(0,0,0,0.18)" }]} />
                </>
            ) : null}

            <SafeAreaView style={{ flex: 1, backgroundColor: bgImage ? "transparent" : DEFAULT_BG }}>
                <StatusBar
                    barStyle={themeName === "dark" ? "light-content" : "dark-content"}
                    backgroundColor="transparent"
                />

                <View style={[styles.header, { backgroundColor: "transparent" }]}>
                    <Text style={[styles.headerTitle, { color: T.onBackground }]}>Chats</Text>

                    <View style={{ flexDirection: "row" }}>
                        <TouchableOpacity
                            style={[styles.hIcon, { backgroundColor: T.surface, marginRight: scale(8) }]}
                            onPress={() => setWallModal(true)}
                        >
                            <MaterialCommunityIcons name="image-multiple" size={moderateScale(18)} color={T.onBackground} />
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.hIcon, { backgroundColor: T.surface }]}
                            onPress={() => navigation?.navigate?.("CreateTicketScreen")}
                        >
                            <MaterialCommunityIcons name="lifebuoy" size={moderateScale(18)} color={T.onBackground} />
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={{ paddingHorizontal: scale(16) }}>
                    <View style={[styles.searchRow, { backgroundColor: T.surface, borderColor: T.border }]}>
                        <MaterialCommunityIcons name="magnify" size={moderateScale(18)} color={T.muted} />
                        <TextInput
                            value={query}
                            onChangeText={(t) => setQuery(S(t))}
                            placeholder="Search users, teams, messages…"
                            placeholderTextColor={T.muted}
                            style={{ flex: 1, marginLeft: scale(8), color: T.onBackground, fontWeight: "800", fontSize: moderateScale(13) }}
                        />
                        {query ? (
                            <TouchableOpacity onPress={() => setQuery("")}>
                                <MaterialCommunityIcons name="close-circle" size={moderateScale(16)} color={T.muted} />
                            </TouchableOpacity>
                        ) : null}
                    </View>

                    <View style={{ flexDirection: "row", marginTop: verticalScale(8) }}>
                        {[
                            { id: "all", label: "All" },
                            { id: "unread", label: "Unread" },
                            { id: "pinned", label: "Pinned" },
                        ].map((t) => {
                            const active = t.id === tab;
                            return (
                                <TouchableOpacity
                                    key={t.id}
                                    onPress={() => setTab(t.id)}
                                    style={[
                                        styles.chip,
                                        active
                                            ? { backgroundColor: T.primary, borderColor: T.primary }
                                            : { backgroundColor: T.chipBg, borderColor: T.border },
                                    ]}
                                >
                                    <Text
                                        style={{
                                            color: active ? T.onPrimary : T.chipText,
                                            fontWeight: "800",
                                            fontSize: moderateScale(12),
                                        }}
                                    >
                                        {t.label}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </View>

                <FlatList
                    data={useMemo(() => filtered, [filtered])}
                    keyExtractor={(i) => i.id}
                    contentContainerStyle={{ paddingVertical: verticalScale(8), paddingHorizontal: scale(16), }}
                    ItemSeparatorComponent={() => <View style={{ height: verticalScale(8) }} />}
                    renderItem={({ item }) => (
                        <Animated.View
                            style={{
                                transform: [{ translateX: slideLeft }],
                                borderRadius: scale(12),
                                overflow: "hidden",             
                            }}>
                            <TouchableOpacity
                                onPress={() => onOpenChat(item)}
                                onLongPress={() => togglePin(item.id)}
                                activeOpacity={0.9}
                                style={[
                                    styles.tile,
                                    { backgroundColor: T.elevated, },
                                ]}
                            >
                                <View style={[styles.avatar,]}>
                                    <Image
                                        source={item?.avatar ? { uri: item.avatar } : avatar}
                                        style={styles.avatarImg}
                                        resizeMode="cover"
                                        onError={(e) => console.log('Avatar load error:', e.nativeEvent?.error)}
                                    />
                                    {item.online ? <View style={[styles.dot, { backgroundColor: T.success }]} /> : null}
                                </View>

                                <View style={{ flex: 1 }}>
                                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                                        <Text style={[styles.name, { color: T.onBackground }]} numberOfLines={1}>
                                            {item.name}
                                        </Text>
                                        {item.pinned ? (
                                            <MaterialCommunityIcons
                                                name="pin-outline"
                                                size={moderateScale(14)}
                                                color={T.accent}
                                                style={{ marginLeft: scale(6) }}
                                            />
                                        ) : null}
                                    </View>

                                    <Text
                                        numberOfLines={1}
                                        style={{ color: item.unread ? T.onBackground : T.muted, fontWeight: item.unread ? "800" : "700" }}
                                    >
                                        {item.typing ? "Typing…" : item.lastMsg || "—"}
                                    </Text>
                                </View>

                                <View style={{ alignItems: "flex-end", marginLeft: scale(8) }}>
                                    <Text style={{ color: T.muted, fontWeight: "700", fontSize: moderateScale(10) }}>
                                        {fmtTime(item.lastAt)}
                                    </Text>
                                    {item.unread ? (
                                        <View style={[styles.unread, { backgroundColor: T.primary }]}>
                                            <Text style={{ color: T.onPrimary, fontWeight: "900", fontSize: moderateScale(10) }}>
                                                {item.unread}
                                            </Text>
                                        </View>
                                    ) : (
                                        <Text style={{ color: T.muted, fontSize: moderateScale(10), marginTop: verticalScale(4) }}>
                                            {item.label}
                                        </Text>
                                    )}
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

                <Modal visible={wallModal} transparent animationType="fade" onRequestClose={() => setWallModal(false)}>
                    <View style={{ flex: 1, backgroundColor: "#0007", alignItems: "center", justifyContent: "center" }}>
                        <View
                            style={{
                                width: "94%",
                                maxHeight: "78%",
                                borderRadius: scale(16),
                                borderWidth: 1,
                                borderColor: "#ffffff20",
                                backgroundColor: "#10131aEE",
                                overflow: "hidden",
                            }}
                        >
                            <View style={{ padding: scale(12), borderBottomWidth: 1, borderBottomColor: "#ffffff22", flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                                <Text style={{ color: "#fff", fontWeight: "900", fontSize: moderateScale(14) }}>Choose Image Theme</Text>
                                <TouchableOpacity onPress={() => setWallModal(false)} style={{ padding: scale(6), borderRadius: scale(8), backgroundColor: "#ffffff22" }}>
                                    <MaterialCommunityIcons name="close" size={moderateScale(16)} color="#fff" />
                                </TouchableOpacity>
                            </View>

                            <FlatList
                                data={WALLPAPERS}
                                keyExtractor={(i) => i.id}
                                numColumns={2}
                                contentContainerStyle={{ padding: scale(10) }}
                                columnWrapperStyle={{ justifyContent: "space-between", marginBottom: scale(10) }}
                                renderItem={({ item }) => (
                                    <TouchableOpacity
                                        onPress={() => applyWallpaper(item)}
                                        activeOpacity={0.9}
                                        style={{ width: "48%", aspectRatio: 1.4, borderRadius: scale(12), overflow: "hidden", backgroundColor: "#000" }}
                                    >
                                        <Image source={{ uri: item.uri }} style={{ width: "100%", height: "100%" }} />
                                        <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: scale(8), backgroundColor: "rgba(0,0,0,0.35)" }}>
                                            <Text style={{ color: "#fff", fontWeight: "800", fontSize: moderateScale(11) }} numberOfLines={1}>
                                                {item.name}
                                            </Text>
                                        </View>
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
        paddingVertical: verticalScale(10),
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginTop: 40
    },
    hIcon: {
        width: scale(36),
        height: scale(36),
        borderRadius: scale(10),
        alignItems: "center",
        justifyContent: "center",
    },
    headerTitle: { fontSize: moderateScale(18), fontWeight: "900" },

    searchRow: {
        marginTop: verticalScale(6),
        height: verticalScale(44),
        borderRadius: scale(12),
        borderWidth: 1,
        paddingHorizontal: scale(10),
        flexDirection: "row",
        alignItems: "center",
    },

    chip: {
        paddingHorizontal: scale(12),
        paddingVertical: verticalScale(8),
        borderRadius: scale(20),
        borderWidth: 1,
        marginRight: scale(8),
    },

    tile: {
        padding: scale(10),
        flexDirection: "row",
        alignItems: "center",
    },
    avatar: {
        width: scale(44),
        height: scale(44),
        alignItems: "center",
        justifyContent: "center",
        marginRight: scale(10),
        position: "relative",
    },
    avatarImg: {
        width: "100%",
        height: "100%",
        borderRadius: scale(100),
    },
    dot: {
        position: "absolute",
        right: scale(-2),
        bottom: scale(-2),
        width: scale(12),
        height: scale(12),
        borderRadius: scale(6),
        borderWidth: 2,
        borderColor: "#fff",
    },
    name: { fontWeight: "900", fontSize: moderateScale(14), flex: 1 },

    unread: {
        marginTop: verticalScale(4),
        minWidth: scale(18),
        height: scale(18),
        borderRadius: scale(9),
        paddingHorizontal: scale(5),
        alignItems: "center",
        justifyContent: "center",
    },
});
