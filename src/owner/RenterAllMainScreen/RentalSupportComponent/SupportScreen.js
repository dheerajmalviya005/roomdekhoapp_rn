import React, { useMemo, useState } from "react";
import {
    SafeAreaView,
    View,
    Text,
    TextInput,
    TouchableOpacity,
    FlatList,
    StyleSheet,
    LayoutAnimation,
    UIManager,
    Platform,
    Linking,
    ScrollView,
    StatusBar
} from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { useTheme } from "../../../Constant/theme";

if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

const TICKETS = [
    {
        id: "T-1042",
        subject: "Cannot upload property photos",
        created: "2025-10-03",
        status: "OPEN",
        priority: "HIGH",
        requester: "A. Sharma",
    },
    {
        id: "T-1031",
        subject: "Refund not reflecting",
        created: "2025-10-01",
        status: "PENDING",
        priority: "MEDIUM",
        requester: "P. Verma",
    },
    {
        id: "T-1020",
        subject: "Unable to change availability date",
        created: "2025-09-28",
        status: "RESOLVED",
        priority: "LOW",
        requester: "K. Jain",
    },
];

const FAQ_SECTIONS = [
    {
        title: "Account & Access",
        items: [
            { q: "I forgot my password. What now?", a: "Go to Login → Forgot Password and follow the steps sent to your email." },
            { q: "How do I change my email or phone?", a: "Settings → Profile → Edit details → Save." },
        ],
    },
    {
        title: "Listing & Rooms",
        items: [
            { q: "How to create a new room?", a: "Admin → Rooms → Create Room → Fill details and upload at least 5 media." },
            { q: "Why is my listing not visible?", a: "Ensure it's published and availability date is not in far future." },
        ],
    },
    {
        title: "Payments",
        items: [
            { q: "Security deposit timelines?", a: "Deposits are processed instantly; bank reflection may take 1–3 business days." },
            { q: "Edit rent after publishing?", a: "Open the listing → Edit → Pricing → Update and Save. Tenants are notified." },
        ],
    },
];

export default function SupportScreen({ navigation }) {
    const { theme: C, themeName } = useTheme();

    const [tab, setTab] = useState("Tickets");
    const [search, setSearch] = useState("");

    const kpi = useMemo(() => {
        const open = TICKETS.filter(t => t.status === "OPEN").length;
        const pending = TICKETS.filter(t => t.status === "PENDING").length;
        const resolved = TICKETS.filter(t => t.status === "RESOLVED").length;
        return { open, pending, resolved, total: TICKETS.length };
    }, []);

    const filteredTickets = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return TICKETS;
        return TICKETS.filter(t =>
            [t.id, t.subject, t.status, t.priority, t.requester].join(" ").toLowerCase().includes(q)
        );
    }, [search]);

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: C.background }}>
            <StatusBar
                barStyle={themeName === "dark" ? "light-content" : "dark-content"}
                backgroundColor={C.background}
            />
            <View style={[s.header, { backgroundColor: C.background }]}>
                <Text style={[s.headerTitle, { color: C.onBackground }]}>Support</Text>

                {/* <TouchableOpacity
                    style={[s.iconBtn, { backgroundColor: C.accent }]}
                    onPress={() => { }}
                >
                    <MaterialCommunityIcons name="headset" size={moderateScale(20)} color={C.onPrimary} />
                </TouchableOpacity> */}
            </View>



            <View style={{ paddingHorizontal: scale(16), marginTop: verticalScale(10), flexDirection: "row", }}>
                {["Tickets", "FAQs", "Contact"].map(t => {
                    const active = tab === t;
                    return (
                        <TouchableOpacity
                            key={t}
                            onPress={() => { setTab(t); LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut); }}
                            style={[
                                s.tab,
                                {
                                    backgroundColor: active ? C.primary : C.chipBg,
                                    borderColor: active ? C.primary : C.border,
                                    marginRight: scale(8),
                                },
                            ]}
                        >
                            <Text style={[s.tabTxt, { color: active ? C.onPrimary : C.chipText }]}>{t}</Text>
                        </TouchableOpacity>
                    );
                })}
            </View>

            {tab === "Tickets" ? (
                <TicketsView C={C} kpi={kpi} data={filteredTickets} onCreate={() => navigation.navigate("CreateTicketScreen")} />
            ) : tab === "FAQs" ? (
                <FaqView C={C} data={FAQ_SECTIONS} query={search} />
            ) : (
                <ContactView C={C} />
            )}
        </SafeAreaView>
    );
}

function TicketsView({ C, kpi, data, onCreate }) {
    const renderItem = ({ item }) => {
        const statusLabel =
            item.status === "PENDING" ? "Pending" :
                item.status === "OPEN" ? "Open" :
                    item.status === "RESOLVED" ? "Resolved" : item.status;

        return (
            <View style={[s.ticketCard, { backgroundColor: C.elevated, borderColor: C.border }]}>
                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                    <Text style={{ color: C.onBackground, fontWeight: "800", fontSize: moderateScale(14) }}>
                        {item.subject}
                    </Text>
                    <Badge C={C} text={item.priority} tone={priorityTone(item.priority, C)} />
                </View>

                <Text style={{ color: C.muted, marginTop: verticalScale(4) }}>
                    #{item.id} • {item.requester}
                </Text>

                <View style={{ flexDirection: "row", alignItems: "center", marginTop: verticalScale(8), justifyContent: "space-between" }}>
                    <Badge C={C} text={item.status} tone={statusTone(item.status, C)} />
                    <Text style={{ color: C.muted, fontSize: moderateScale(11) }}>Created {item.created}</Text>
                </View>

                <View
                    style={{
                        flexDirection: "row",
                        marginTop: verticalScale(10),
                        justifyContent: "space-between",
                    }}
                >
                    <View style={{ flex: 1, marginRight: scale(10) }}>
                        <GhostBtn
                            C={C}
                            icon="eye-outline"
                            label="View"
                            onPress={() => { }}
                            style={{ width: "100%", height: verticalScale(30) }}
                        />
                    </View>

                    <View style={{ flex: 1, marginRight: scale(10) }}>
                        <GhostBtn
                            C={C}
                            icon="note-edit-outline"
                            label="Add note"
                            onPress={() => { }}
                            style={{ width: "100%", height: verticalScale(30) }}
                        />
                    </View>

                    <View style={{ flex: 1 }}>
                        <SolidBtn
                            C={C}
                            icon="check-circle-outline"
                            label={statusLabel}
                            onPress={() => { }}
                            style={{ width: "100%", height: verticalScale(30) }}
                        />
                    </View>
                </View>

            </View>
        );
    };


    return (
        <FlatList
            ListHeaderComponent={
                <View>
                    <View style={{ marginTop: verticalScale(12) }}>
                        <TouchableOpacity style={[s.createBtn, { backgroundColor: C.primary }]} onPress={onCreate}>
                            <MaterialCommunityIcons name="plus" size={moderateScale(18)} color={C.onPrimary} />
                            <Text style={[s.createBtnTxt, { color: C.onPrimary }]}>Create new ticket</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={{ marginTop: verticalScale(10), flexDirection: "row", alignItems: "center", marginBottom: 10 }}>
                        <Text style={{ color: C.onBackground, fontWeight: "800", fontSize: moderateScale(14) }}>
                            Recent tickets
                        </Text>
                    </View>
                </View>
            }
            data={data}
            keyExtractor={(x) => x.id}
            renderItem={renderItem}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: scale(16), paddingVertical: verticalScale(10), paddingBottom: verticalScale(24) }}
            ItemSeparatorComponent={() => <View style={{ height: verticalScale(10) }} />}
        />
    );
}

function FaqView({ C, data, query }) {
    const filtered = useMemo(() => {
        const q = (query || "").trim().toLowerCase();
        if (!q) return data;
        return data
            .map(sec => ({
                ...sec,
                items: sec.items.filter(it => (it.q + " " + it.a).toLowerCase().includes(q)),
            }))
            .filter(sec => sec.items.length);
    }, [data, query]);

    return (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: scale(16), paddingBottom: verticalScale(24) }}>
            {filtered.map((sec, i) => (
                <FaqSection key={sec.title + i} C={C} title={sec.title} items={sec.items} />
            ))}

            <Text style={{ color: C.onBackground, fontWeight: "800", fontSize: moderateScale(14), marginTop: verticalScale(10) }}>
                Quick actions
            </Text>
            <View style={{ flexDirection: "row", marginTop: verticalScale(8) }}>
                <GhostBtn C={C} icon="file-document-edit" label="Guides" onPress={() => { }} style={{ marginRight: scale(8) }} />
                <GhostBtn C={C} icon="forum-outline" label="Community" onPress={() => { }} />
            </View>
        </ScrollView>
    );
}

function FaqSection({ C, title, items }) {
    const [open, setOpen] = useState(true);
    return (
        <View style={[s.card, { backgroundColor: C.elevated, borderColor: C.border }]}>
            <TouchableOpacity
                style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}
                onPress={() => { LayoutAnimation.easeInEaseOut(); setOpen(v => !v); }}
            >
                <Text style={{ color: C.onBackground, fontWeight: "800" }}>{title}</Text>
                <MaterialCommunityIcons name={open ? "chevron-up" : "chevron-down"} size={moderateScale(20)} color={C.onBackground} />
            </TouchableOpacity>

            {open && (
                <View style={{ marginTop: verticalScale(8) }}>
                    {items.map((it, i) => (<FaqItem key={i} C={C} q={it.q} a={it.a} />))}
                </View>
            )}
        </View>
    );
}

function FaqItem({ C, q, a }) {
    const [open, setOpen] = useState(false);
    return (
        <View style={{ borderTopWidth: 1, borderTopColor: C.border }}>
            <TouchableOpacity
                style={{ paddingVertical: verticalScale(10), flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}
                onPress={() => { LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut); setOpen(v => !v); }}
            >
                <Text style={{ color: C.onBackground, fontWeight: "700", flex: 1, paddingRight: scale(10) }}>{q}</Text>
                <MaterialCommunityIcons name={open ? "minus" : "plus"} size={moderateScale(16)} color={C.muted} />
            </TouchableOpacity>
            {open && (
                <Text style={{ color: C.muted, paddingBottom: verticalScale(10), lineHeight: 20 }}>
                    {a}
                </Text>
            )}
        </View>
    );
}

function ContactView({ C }) {
    return (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: scale(16), paddingBottom: verticalScale(24) }}>
            <Text style={{ color: C.onBackground, fontWeight: "800", fontSize: moderateScale(14) }}>
                Get in touch
            </Text>

            <View style={{ marginTop: verticalScale(10) }}>
                <ContactCard
                    C={C}
                    icon="chat-processing"
                    title="Live Chat"
                    sub="Get instant help from our team"
                    actionText="Start chat"
                    onPress={() => { }}
                    tint={C.info}
                />
                <ContactCard
                    C={C}
                    icon="phone"
                    title="Call Support"
                    sub="Mon–Sat, 9 AM – 8 PM IST"
                    actionText="Call now"
                    onPress={() => Linking.openURL("tel:+911234567890")}
                    tint={C.success}
                />
                <ContactCard
                    C={C}
                    icon="email-outline"
                    title="Email"
                    sub="support@universityliving.example"
                    actionText="Email us"
                    onPress={() => Linking.openURL("mailto:support@universityliving.example")}
                    tint={C.primary}
                />
            </View>

            <Text style={{ color: C.onBackground, fontWeight: "800", fontSize: moderateScale(14), marginTop: verticalScale(12) }}>
                Helpful links
            </Text>
            <View style={{ flexDirection: "row", marginTop: verticalScale(8) }}>
                <GhostBtn C={C} icon="shield-check" label="Safety & Policies" onPress={() => { }} style={{ marginRight: scale(8) }} />
                <GhostBtn C={C} icon="file-document" label="Terms" onPress={() => { }} />
            </View>
        </ScrollView>
    );
}



function Badge({ C, text, tone }) {
    return (
        <View style={[s.badge, { backgroundColor: tone.bg, borderColor: tone.bd }]}>
            <Text style={{ color: tone.fg, fontWeight: "800", fontSize: moderateScale(10) }}>{text}</Text>
        </View>
    );
}
const statusTone = (status, C) => {
    switch (status) {
        case "OPEN": return { bg: C.info + "22", bd: C.border, fg: C.info };
        case "PENDING": return { bg: C.warning + "22", bd: C.border, fg: C.warning };
        case "RESOLVED": return { bg: C.success + "22", bd: C.border, fg: C.success };
        default: return { bg: C.surface, bd: C.border, fg: C.onBackground };
    }
};
const priorityTone = (p, C) => {
    switch (p) {
        case "HIGH": return { bg: C.error + "22", bd: C.border, fg: C.error };
        case "MEDIUM": return { bg: C.warning + "22", bd: C.border, fg: C.warning };
        case "LOW": return { bg: C.muted + "22", bd: C.border, fg: C.muted };
        default: return { bg: C.surface, bd: C.border, fg: C.onBackground };
    }
};

function GhostBtn({ C, icon, label, onPress, style }) {
    return (
        <TouchableOpacity
            onPress={onPress}
            style={[s.btnGhost, { borderColor: C.border, backgroundColor: C.surface }, style]}
            activeOpacity={0.85}
        >
            {icon ? <MaterialCommunityIcons name={icon} size={moderateScale(16)} color={C.onBackground} /> : null}
            <Text style={[s.btnGhostTxt, { color: C.onBackground }]}>{label}</Text>
        </TouchableOpacity>
    );
}
function SolidBtn({ C, icon, label, onPress, style }) {
    return (
        <TouchableOpacity
            onPress={onPress}
            style={[s.btnSolid, { backgroundColor: C.primary }, style]}
            activeOpacity={0.9}
        >
            {icon ? <MaterialCommunityIcons name={icon} size={moderateScale(16)} color={C.onPrimary} /> : null}
            <Text style={[s.btnSolidTxt, { color: C.onPrimary }]}>{label}</Text>
        </TouchableOpacity>
    );
}
function ContactCard({ C, icon, title, sub, actionText, onPress, tint }) {
    return (
        <View style={[s.card, { backgroundColor: C.elevated, borderColor: C.border }]}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
                <View style={[s.contactIcon, { backgroundColor: C.surface }]}>
                    <MaterialCommunityIcons name={icon} size={moderateScale(18)} color={tint} />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={{ color: C.onBackground, fontWeight: "800" }}>{title}</Text>
                    <Text style={{ color: C.muted, marginTop: verticalScale(2) }}>{sub}</Text>
                </View>
                <SolidBtn C={C} label={actionText} onPress={onPress} />
            </View>
        </View>
    );
}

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
    headerTitle: { fontSize: moderateScale(16), fontWeight: "800" },

    searchBox: {
        borderWidth: 1,
        borderRadius: scale(12),
        paddingHorizontal: scale(10),
        height: verticalScale(44),
        flexDirection: "row",
        alignItems: "center",
    },
    searchInput: {
        flex: 1,
        marginLeft: scale(8),
        fontSize: moderateScale(13),
        paddingVertical: 0,
    },

    tab: {
        borderWidth: 1,
        paddingHorizontal: scale(12),
        paddingVertical: verticalScale(8),
        borderRadius: scale(20),
    },
    tabTxt: { fontSize: moderateScale(12), fontWeight: "800" },

    kpi: {
        flex: 1,
        marginRight: scale(8),
        borderRadius: scale(12),
        borderWidth: 1,
        padding: scale(10),
    },
    kpiIconWrap: {
        width: scale(30),
        height: scale(30),
        borderRadius: scale(8),
        alignItems: "center",
        justifyContent: "center",
        marginBottom: verticalScale(6),
    },
    kpiValue: { fontSize: moderateScale(16), fontWeight: "800" },
    kpiLabel: { marginTop: verticalScale(2), fontSize: moderateScale(11), fontWeight: "600" },

    createBtn: {
        height: verticalScale(44),
        borderRadius: scale(12),
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "row",
    },
    createBtnTxt: { marginLeft: scale(8), fontWeight: "800" },

    card: {
        borderRadius: scale(12),
        borderWidth: 1,
        padding: scale(12),
        marginBottom: verticalScale(10),
    },

    ticketCard: {
        borderRadius: scale(12),
        borderWidth: 1,
        padding: scale(12),
    },

    badge: {
        paddingHorizontal: scale(8),
        paddingVertical: verticalScale(4),
        borderRadius: scale(12),
        borderWidth: 1,
    },

    btnGhost: {
        paddingHorizontal: scale(12),
        height: verticalScale(36),
        borderRadius: scale(10),
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "row",
    },
    btnGhostTxt: { marginLeft: scale(6), fontWeight: "800", fontSize: moderateScale(12) },

    btnSolid: {
        paddingHorizontal: scale(10),
        height: verticalScale(30),
        borderRadius: scale(10),
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "row",
    },
    btnSolidTxt: { marginLeft: scale(6), fontWeight: "800", fontSize: moderateScale(12) },

    contactIcon: {
        width: scale(32),
        height: scale(32),
        borderRadius: scale(10),
        alignItems: "center",
        justifyContent: "center",
        marginRight: scale(5),
    },
});
