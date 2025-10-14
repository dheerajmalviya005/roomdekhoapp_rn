import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import {
    SafeAreaView,
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    StatusBar,
    SectionList,
    Animated,
    Platform,
    UIManager,
    LayoutAnimation,
} from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { useTheme } from "../../Constant/theme";


if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

const now = Date.now();
const agoMin = (m) => new Date(now - m * 60 * 1000).toISOString();

const RAW = [
    { id: "n1", type: "ticket", title: "New ticket assigned", body: "Refund request • TKT-09218", at: agoMin(2), unread: true, pinned: true, actor: "Support Bot", badge: "High" },
    { id: "n2", type: "payment", title: "Payout processed", body: "UL → LL-29811 • ₹38,500", at: agoMin(9), unread: false, pinned: false, actor: "Finance", badge: "Payout" },
    { id: "n3", type: "system", title: "New version", body: "v3.6.2 deployed to production", at: agoMin(22), unread: true, pinned: false, actor: "Release Bot", badge: "Release" },
    { id: "n4", type: "task", title: "KYC verification", body: "Tenant • Ishita Sharma", at: agoMin(61), unread: true, pinned: false, actor: "Verification", badge: "KYC" },
    { id: "n5", type: "chat", title: "New message", body: "Landlord • Ms. Turner", at: agoMin(90), unread: false, pinned: false, actor: "Messenger", badge: "Chat" },
    { id: "n6", type: "alert", title: "Overdue draft", body: "Listing not published • L-219", at: agoMin(160), unread: true, pinned: false, actor: "Listings", badge: "Overdue" },
    { id: "n7", type: "ticket", title: "Ticket updated", body: "Maintenance • TKT-09177", at: agoMin(60 * 24 + 15), unread: false, pinned: false, actor: "Maintenance", badge: "Update" },
    { id: "n8", type: "system", title: "Role changed", body: "You are now Admin", at: agoMin(60 * 24 + 80), unread: false, pinned: false, actor: "IAM", badge: "Role" },
    { id: "n9", type: "payment", title: "Refund issued", body: "TXN • RF-338201", at: agoMin(60 * 48 + 5), unread: false, pinned: false, actor: "Finance", badge: "Refund" },
    { id: "n10", type: "task", title: "Reminder", body: "Publish 3 drafts today", at: agoMin(60 * 72 + 5), unread: false, pinned: false, actor: "Planner", badge: "Plan" },
];

const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x.getTime(); };
const isToday = (iso) => startOfDay(iso) === startOfDay(new Date());
const isYesterday = (iso) => { const y = new Date(); y.setDate(y.getDate() - 1); return startOfDay(iso) === startOfDay(y); };
const fmtTimeShort = (iso) => {
    const d = new Date(iso);
    const hh = d.getHours(); const mm = String(d.getMinutes()).padStart(2, "0");
    const ap = hh >= 12 ? "PM" : "AM"; const hh12 = hh % 12 || 12;
    return `${hh12}:${mm} ${ap}`;
};
const iconByType = (t) =>
    t === "ticket" ? "lifebuoy" :
        t === "payment" ? "cash-multiple" :
            t === "task" ? "check-circle-outline" :
                t === "chat" ? "message-text-outline" :
                    t === "alert" ? "alert-decagram-outline" : "cog-outline";

const byPinnedThenRecent = (a, b) => {
    if (a.pinned !== b.pinned) return Number(b.pinned) - Number(a.pinned);
    return new Date(b.at) - new Date(a.at);
};

const Chip = React.memo(function Chip({ id, label, active, onPress, T }) {
    return (
        <TouchableOpacity
            onPress={() => onPress(id)}
            style={[
                styles.chip,
                active ? { backgroundColor: T.accent, borderColor: T.accent } : { backgroundColor: T.chipBg, borderColor: T.border },
            ]}
            activeOpacity={0.9}
        >
            <Text style={{ color: active ? T.onPrimary : T.accent, fontWeight: "800", fontSize: moderateScale(12) }}>
                {label}
            </Text>
        </TouchableOpacity>
    );
});

const Row = React.memo(function Row({ item, T, selectMode, isSelected, onPressItem, onLongItem }) {
    const fade = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.timing(fade, { toValue: 1, duration: 180, useNativeDriver: true }).start();
    }, [fade]);

    return (
        <Animated.View style={{ opacity: fade }}>
            <TouchableOpacity
                onLongPress={() => onLongItem(item.id)}
                onPress={() => onPressItem(item.id)}
                activeOpacity={0.9}
                style={[styles.row, { backgroundColor: T.elevated, borderColor: T.accent }]}
            >
                <View style={[styles.leading, { backgroundColor: T.surface }]}>
                    {selectMode ? (
                        <MaterialCommunityIcons
                            name={isSelected ? "checkbox-marked" : "checkbox-blank-outline"}
                            size={moderateScale(18)}
                            color={isSelected ? T.accent : T.muted}
                        />
                    ) : (
                        <MaterialCommunityIcons
                            name={iconByType(item.type)}
                            size={moderateScale(18)}
                            color={item.unread ? T.primary : T.onBackground}
                        />
                    )}
                </View>

                <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                        <Text
                            style={[
                                styles.title,
                                { color: T.onBackground, fontWeight: item.unread ? "900" : "800" },
                            ]}
                            numberOfLines={1}
                        >
                            {item.title}
                        </Text>
                        {item.pinned ? (
                            <MaterialCommunityIcons
                                name="pin"
                                size={moderateScale(14)}
                                color={T.warning}
                                style={{ marginLeft: scale(6) }}
                            />
                        ) : null}
                    </View>

                    <Text style={{ color: T.muted, fontWeight: "700" }} numberOfLines={1}>
                        {item.body}
                    </Text>

                    <View style={{ flexDirection: "row", alignItems: "center", marginTop: verticalScale(6) }}>
                        <View style={[styles.metaPill, { backgroundColor: T.chipBg, borderColor: T.border }]}>
                            <Text style={{ color: T.chipText, fontWeight: "800", fontSize: moderateScale(10) }}>
                                {item.badge}
                            </Text>
                        </View>
                        <Text style={{ color: T.muted, fontWeight: "700", marginLeft: scale(8), fontSize: moderateScale(11) }}>
                            {item.actor} • {fmtTimeShort(item.at)}
                        </Text>
                    </View>
                </View>
            </TouchableOpacity>
        </Animated.View>
    );
});

export default function NotificationCenterScreen({ navigation }) {
    const { theme: T, themeName } = useTheme();

    const [query, setQuery] = useState("");
    const [tab, setTab] = useState("all");
    const [list, setList] = useState(RAW);
    const [selectMode, setSelectMode] = useState(false);
    const [selected, setSelected] = useState(new Set());

    const unreadCount = useMemo(() => list.filter((n) => n.unread).length, [list]);

    const filtered = useMemo(() => {
        let arr = [...list];
        const q = (query ?? "").trim().toLowerCase();

        if (q) {
            arr = arr.filter(
                (n) =>
                    (n.title || "").toLowerCase().includes(q) ||
                    (n.body || "").toLowerCase().includes(q) ||
                    (n.actor || "").toLowerCase().includes(q) ||
                    (n.badge || "").toLowerCase().includes(q)
            );
        }
        if (tab === "unread") arr = arr.filter((n) => n.unread);
        if (tab === "system") arr = arr.filter((n) => n.type === "system");
        if (tab === "payments") arr = arr.filter((n) => n.type === "payment");
        if (tab === "tickets") arr = arr.filter((n) => n.type === "ticket");

        arr.sort(byPinnedThenRecent);
        return arr;
    }, [list, tab, query]);

    const sections = useMemo(() => {
        const today = filtered.filter((n) => isToday(n.at));
        const yday = filtered.filter((n) => isYesterday(n.at));
        const earlier = filtered.filter((n) => !isToday(n.at) && !isYesterday(n.at));

        const toSection = (title, data) => (data.length ? [{ title, data }] : []);
        return [
            ...toSection("Today", today),
            ...toSection("Yesterday", yday),
            ...toSection("Earlier", earlier),
        ];
    }, [filtered]);

    const toggleRead = useCallback((id) => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setList((prev) => prev.map((n) => (n.id === id ? { ...n, unread: !n.unread } : n)));
    }, []);

    const markAllRead = useCallback(() => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setList((prev) => prev.map((n) => ({ ...n, unread: false })));
    }, []);

    const enterSelect = useCallback(() => { setSelectMode(true); setSelected(new Set()); }, []);
    const exitSelect = useCallback(() => { setSelectMode(false); setSelected(new Set()); }, []);

    const toggleSelect = useCallback((id) => {
        setSelected((prev) => {
            const x = new Set(prev);
            x.has(id) ? x.delete(id) : x.add(id);
            return x;
        });
    }, []);

    const bulk = useMemo(() => ({
        read: () => {
            LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
            setList((prev) => prev.map((n) => (selected.has(n.id) ? { ...n, unread: false } : n)));
            exitSelect();
        },
        unread: () => {
            LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
            setList((prev) => prev.map((n) => (selected.has(n.id) ? { ...n, unread: true } : n)));
            exitSelect();
        },
        delete: () => {
            LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
            setList((prev) => prev.filter((n) => !selected.has(n.id)));
            exitSelect();
        },
        pin: () => {
            LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
            setList((prev) => prev.map((n) => (selected.has(n.id) ? { ...n, pinned: true } : n)));
            exitSelect();
        },
    }), [selected]);

    const onPressItem = useCallback((id) => {
        if (selectMode) {
            toggleSelect(id);
        } else {
            toggleRead(id);
        }
    }, [selectMode, toggleSelect, toggleRead]);

    const onLongItem = useCallback((id) => {
        if (selectMode) {
            toggleSelect(id);
        } else {
            enterSelect();
            toggleSelect(id);
        }
    }, [selectMode, toggleSelect, enterSelect]);

    const onChangeTab = useCallback((id) => setTab(id), []);

    const Empty = () => (
        <View style={{ alignItems: "center", paddingVertical: verticalScale(40) }}>
            <MaterialCommunityIcons name="bell-off-outline" size={moderateScale(48)} color={T.muted} />
            <Text style={{ color: T.muted, fontWeight: "800", marginTop: verticalScale(8) }}>
                Nothing here yet
            </Text>
            <Text style={{ color: T.muted, marginTop: verticalScale(4) }}>
                Try changing filters or resetting search.
            </Text>
        </View>
    );

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: T.background }}>
            <StatusBar
                barStyle={themeName === "dark" ? "light-content" : "dark-content"}
                backgroundColor={T.background}
            />

            <View style={[styles.header]}>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <TouchableOpacity
                        style={[styles.hBtn, { backgroundColor: T.accent }]}
                        onPress={() => navigation?.goBack?.()}
                    >
                        <MaterialCommunityIcons name="arrow-left" size={moderateScale(18)} color={T.onPrimary} />
                    </TouchableOpacity>
                    <Text style={[styles.headerTitle, { color: T.onBackground }]}>Notifications</Text>
                </View>

                <View style={{ flexDirection: "row", alignItems: "center" }}>
                    {!selectMode ? (
                        <>
                            <TouchableOpacity
                                style={[styles.hBtn, { backgroundColor: T.accent, marginRight: scale(8) }]}
                                onPress={markAllRead}
                            >
                                <MaterialCommunityIcons name="check-all" size={moderateScale(18)} color={T.onPrimary} />
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.hBtn, { backgroundColor: T.accent, marginRight: scale(8) }]}
                                onPress={() => (selectMode ? exitSelect() : enterSelect())}
                            >
                                <MaterialCommunityIcons name="selection" size={moderateScale(18)} color={T.onPrimary} />
                            </TouchableOpacity>
                        </>
                    ) : (
                        <>
                            <TouchableOpacity style={[styles.hBtn, { backgroundColor: T.accent, marginRight: scale(8) }]} onPress={bulk.read}>
                                <MaterialCommunityIcons name="email-check-outline" size={moderateScale(18)} color={T.onPrimary} />
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.hBtn, { backgroundColor: T.accent, marginRight: scale(8) }]} onPress={bulk.unread}>
                                <MaterialCommunityIcons name="email-alert-outline" size={moderateScale(18)} color={T.onPrimary} />
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.hBtn, { backgroundColor: T.accent, marginRight: scale(8) }]} onPress={bulk.pin}>
                                <MaterialCommunityIcons name="pin" size={moderateScale(18)} color={T.onPrimary} />
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.hBtn, { backgroundColor: T.accent }]} onPress={bulk.delete}>
                                <MaterialCommunityIcons name="delete-outline" size={moderateScale(18)} color={T.onPrimary} />
                            </TouchableOpacity>
                        </>
                    )}
                </View>
            </View>

            <View style={{ paddingHorizontal: scale(16) }}>
                <View style={[styles.searchRow, { backgroundColor: T.surface, borderColor: T.accent }]}>
                    <MaterialCommunityIcons name="magnify" size={moderateScale(18)} color={T.accent} />
                    <TextInput
                        value={query}
                        onChangeText={setQuery}
                        placeholder="Search notifications…"
                        placeholderTextColor={T.accent}
                        style={{ flex: 1, marginLeft: scale(8), color: T.onBackground, fontWeight: "800", fontSize: moderateScale(13) }}
                    />
                    {query ? (
                        <TouchableOpacity onPress={() => setQuery("")}>
                            <MaterialCommunityIcons name="close-circle" size={moderateScale(16)} color={T.muted} />
                        </TouchableOpacity>
                    ) : null}
                </View>

                <View style={{ flexDirection: "row", marginTop: verticalScale(8), flexWrap: "wrap" }}>
                    <Chip id="all" label="All" active={tab === "all"} onPress={onChangeTab} T={T} />
                    <Chip id="unread" label="Unread" active={tab === "unread"} onPress={onChangeTab} T={T} />
                    <Chip id="tickets" label="Tickets" active={tab === "tickets"} onPress={onChangeTab} T={T} />
                </View>
            </View>

            <SectionList
                sections={sections}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ padding: scale(16), paddingBottom: verticalScale(24) }}
                stickySectionHeadersEnabled
                renderSectionHeader={({ section }) => (
                    <View style={[styles.sectionHdr, { backgroundColor: T.background }]}>
                        <Text style={{ color: T.onBackground, fontWeight: "900" }}>{section.title}</Text>
                    </View>
                )}
                renderItem={({ item }) => (
                    <Row
                        item={item}
                        T={T}
                        selectMode={selectMode}
                        isSelected={selected.has(item.id)}
                        onPressItem={onPressItem}
                        onLongItem={onLongItem}
                    />
                )}
                ListEmptyComponent={<Empty />}
                ItemSeparatorComponent={() => <View style={{ height: verticalScale(8) }} />}
                SectionSeparatorComponent={() => <View style={{ height: verticalScale(8) }} />}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    header: {
        paddingHorizontal: scale(16),
        paddingVertical: verticalScale(10),
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginTop: 30
    },
    hBtn: {
        width: scale(36),
        height: scale(36),
        borderRadius: scale(10),
        alignItems: "center",
        justifyContent: "center",
    },
    headerTitle: { fontSize: moderateScale(16), fontWeight: "900", marginLeft: scale(10) },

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
        marginBottom: verticalScale(8),
    },

    sectionHdr: {
        paddingVertical: verticalScale(6),
    },

    row: {
        borderRadius: scale(12),
        borderWidth: 1,
        padding: scale(12),
        flexDirection: "row",
        alignItems: "center",
    },
    leading: {
        width: scale(36),
        height: scale(36),
        borderRadius: scale(10),
        alignItems: "center",
        justifyContent: "center",
        marginRight: scale(10),
    },
    metaPill: {
        borderRadius: scale(10),
        borderWidth: 1,
        paddingHorizontal: scale(8),
        paddingVertical: verticalScale(3),
    },
    title: {
        fontSize: moderateScale(13.5),
    },
});
