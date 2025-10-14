import React, { useEffect, useMemo, useRef, useState } from "react";
import {
    SafeAreaView,
    View,
    Text,
    TextInput,
    TouchableOpacity,
    FlatList,
    Image,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    StatusBar,
    Animated,
} from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { useTheme } from "../../../Constant/theme";
import ImageIcon from '../../../Assets/Images/images.jpg'
import { useRoute } from '@react-navigation/native';

const me = "u1";
const peer = "u2";
const now = Date.now();

const SEED = [
    {
        id: "m1",
        userId: peer,
        text: "Hi! Welcome to University Living Admin 👋",
        createdAt: now - 1000 * 60 * 60 * 5,
        status: "read",
    },
    {
        id: "m2",
        userId: me,
        text: "Hey! I need to update a listing and share the new media.",
        createdAt: now - 1000 * 60 * 60 * 5 + 50000,
        status: "read",
    },
    {
        id: "m3",
        userId: peer,
        text: "Sure — send them here. Also note: tenants asked for an earlier check-in.",
        createdAt: now - 1000 * 60 * 60 * 4 + 120000,
        status: "read",
    },
    {
        id: "m4",
        userId: me,
        text: "",
        image: "https://picsum.photos/500/300?image=29",
        createdAt: now - 1000 * 60 * 40,
        status: "delivered",
    },
    {
        id: "m5",
        userId: me,
        text: "Uploaded one image. Will add videos soon.",
        createdAt: now - 1000 * 60 * 39,
        status: "delivered",
    },
    {
        id: "m6",
        userId: peer,
        text: "Looks good 👍",
        createdAt: now - 1000 * 60 * 38,
        status: "read",
    },
];

const isSameDay = (a, b) => {
    const A = new Date(a), B = new Date(b);
    return A.getFullYear() === B.getFullYear() &&
        A.getMonth() === B.getMonth() &&
        A.getDate() === B.getDate();
};

const fmtDate = (ts) => {
    const d = new Date(ts);
    return d.toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" });
};

const fmtTime = (ts) => {
    const d = new Date(ts);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

export default function ChatScreen({ navigation }) {
    const { theme: T, themeName } = useTheme();

    const [messages, setMessages] = useState(SEED);
    const route = useRoute();




    const [input, setInput] = useState("");
    const [typing, setTyping] = useState(false);
    const [online, setOnline] = useState(true);

    const listRef = useRef(null);
    const fade = useRef(new Animated.Value(0)).current;

    const [menuOpen, setMenuOpen] = useState(false);
    const [blockOpen, setBlockOpen] = useState(false);
    const [reportOpen, setReportOpen] = useState(false);

    const onBlock = () => { setMenuOpen(false); setBlockOpen(true); };
    const onReport = () => { setMenuOpen(false); setReportOpen(true); };


    useEffect(() => {
        const t1 = setTimeout(() => setTyping(true), 1200);
        const t2 = setTimeout(() => setTyping(false), 4200);
        return () => { clearTimeout(t1); clearTimeout(t2); };
    }, []);

    const dataWithSeparators = useMemo(() => {
        const out = [];
        let last;
        for (let i = 0; i < messages.length; i++) {
            const m = messages[i];
            if (!last || !isSameDay(last.createdAt, m.createdAt)) {
                out.push({ type: "separator", id: `sep-${m.id}`, createdAt: m.createdAt });
            }
            out.push({ ...m, type: m.type || "msg" });
            last = m;
        }
        return out.sort((a, b) => b.createdAt - a.createdAt);
    }, [messages]);

    const onSend = () => {
        const text = input.trim();

        if (!text && !queuedListing) return;

        if (queuedListing) {
            const listingMsg = {
                id: `list-${Date.now()}`,
                userId: me,
                type: 'listing',
                listing: queuedListing,
                createdAt: Date.now() - 1, 
                status: 'sent',
            };
            setMessages(prev => [...prev, listingMsg]);
            setQueuedListing(null);
        }

        if (text) {
            const newMsg = {
                id: `m${Date.now()}`,
                userId: me,
                text,
                createdAt: Date.now(),
                status: 'sent',
            };
            setMessages(prev => [...prev, newMsg]);
        }

        setInput('');
        requestAnimationFrame(scrollToBottom);
    };




    const [queuedListing, setQueuedListing] = useState(route?.params?.listing ?? null);

    useEffect(() => {
        setQueuedListing(route?.params?.listing ?? null);
    }, [route?.params?.listing]);

    useEffect(() => {
        const listing = route?.params?.listing;
        const draft = route?.params?.draft;
        if (draft) {
            setInput(draft);
        } else if (listing) {
            setInput(`I want to book ${listing?.title || "this property"} (${listing?.price || ""}).`);
        }
    }, [route?.params?.listing, route?.params?.draft]);


    useEffect(() => {
        console.log('ChatScreen params ->', route?.params);
    }, [route?.params]);


    const onAttach = () => {
        const newMsg = {
            id: `m${Date.now()}`,
            userId: me,
            text: "",
            image: "https://picsum.photos/600/400?random=2",
            createdAt: Date.now(),
            status: "sent",
        };
        setMessages((p) => [...p, newMsg]);
    };

    const onVoice = () => {
    };

    const onScroll = (e) => {
        const y = e.nativeEvent.contentOffset.y;
        Animated.timing(fade, { toValue: y > 200 ? 1 : 0, duration: 180, useNativeDriver: true }).start();
    };

    const scrollToBottom = () => listRef.current?.scrollToOffset?.({ offset: 0, animated: true });

    const renderItem = ({ item, index }) => {
        if (item.type === "separator") {
            const label = fmtDate(item.createdAt);
            return (
                <View style={[styles.separator, { backgroundColor: T.surface, borderColor: T.border }]}>
                    <Text style={{ color: T.muted, fontWeight: "700", fontSize: moderateScale(11) }}>{label}</Text>
                </View>
            );
        }
        if (item.type === "listing") {
            return (
                <View style={{ flexDirection: "row", justifyContent: "flex-end", marginVertical: verticalScale(4) }}>
                    <ListingCard
                        listing={item.listing}
                        T={T}
                        navigation={navigation}
                        setInput={setInput}
                    />
                </View>
            );
        }
        const isMe = item.userId === me;
        const next = dataWithSeparators[index + 1];
        const showAvatar = !isMe && (!next || next.type !== "msg" || next.userId !== item.userId || Math.abs(item.createdAt - next.createdAt) > 5 * 60 * 1000);

        return (
            <View style={[styles.row, { justifyContent: isMe ? "flex-end" : "flex-start" }]}>
                {!isMe && (
                    <View style={{ width: scale(32), alignItems: "center" }}>
                        {showAvatar ? (
                            <View style={[styles.avatar, { backgroundColor: T.surface, borderColor: T.border }]}>
                                <MaterialCommunityIcons name="account" size={moderateScale(16)} color={T.muted} />
                            </View>
                        ) : (
                            <View style={{ width: scale(32) }} />
                        )}
                    </View>
                )}

                <View
                    style={[
                        styles.bubble,
                        {
                            backgroundColor: isMe ? T.primary : T.elevated,
                            borderColor: isMe ? T.primary : T.border,
                            maxWidth: "78%",
                        },
                    ]}
                >
                    {item.image ? (
                        <Image source={{ uri: item.image }} style={styles.image} resizeMode="cover" />
                    ) : null}

                    {!!item.text && (
                        <Text
                            style={{
                                color: isMe ? T.onPrimary : T.onBackground,
                                fontSize: moderateScale(10),
                                fontWeight: "600",
                            }}
                        >
                            {item.text}
                        </Text>
                    )}

                    <View style={styles.metaRow}>
                        <Text
                            style={{
                                color: isMe ? T.onPrimary : T.muted,
                                fontSize: moderateScale(10),
                                marginRight: scale(4),
                            }}
                        >
                            {fmtTime(item.createdAt)}
                        </Text>
                        {isMe ? (
                            <MaterialCommunityIcons
                                name={
                                    item.status === "read"
                                        ? "check-all"
                                        : item.status === "delivered"
                                            ? "check-all"
                                            : "check"
                                }
                                size={moderateScale(14)}
                                color={isMe ? T.onPrimary : T.muted}
                                style={{ opacity: item.status === "read" ? 1 : 0.7 }}
                            />
                        ) : null}
                    </View>
                </View>
            </View>
        );
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: T.background, marginTop: 40 }}>
            <StatusBar
                barStyle={themeName === "dark" ? "light-content" : "dark-content"}
                backgroundColor={T.background}
            />

            <View style={[styles.header]}>
                <TouchableOpacity
                    style={[styles.iconBtn1,]}
                    onPress={() => navigation && navigation.goBack && navigation.goBack()}
                >
                    <MaterialCommunityIcons name="arrow-left" size={moderateScale(30)} color={T.accent} />
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.iconBtn]}
                    onPress={() => navigation?.goBack?.()}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                    <Image
                        source={ImageIcon}
                        resizeMode="cover"
                        style={styles.headerImage}
                    />
                </TouchableOpacity>


                <View style={{ flex: 1, marginLeft: scale(10) }}>
                    <Text style={[styles.title, { color: T.onBackground }]}>Support</Text>
                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                        <View
                            style={{
                                width: scale(8),
                                height: scale(8),
                                borderRadius: scale(4),
                                backgroundColor: online ? T.success : T.disabled,
                                marginRight: scale(6),
                            }}
                        />
                        <Text style={{ color: T.muted, fontSize: moderateScale(11), fontWeight: "700" }}>
                            {online ? "Online" : "Offline"} · replies in 5 min
                        </Text>
                    </View>
                </View>

                <TouchableOpacity style={[styles.iconBtn, { backgroundColor: T.surface, marginRight: scale(6) }]}>
                    <MaterialCommunityIcons name="phone" size={moderateScale(18)} color={T.accent} />
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.iconBtn, { backgroundColor: T.surface }]}
                    onPress={() => setMenuOpen(true)}
                    activeOpacity={0.85}
                >
                    <MaterialCommunityIcons name="dots-vertical" size={moderateScale(18)} color={T.accent} />
                </TouchableOpacity>

            </View>

            {typing ? (
                <View style={{ paddingHorizontal: scale(16), paddingBottom: verticalScale(6) }}>
                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                        <MaterialCommunityIcons name="dots-horizontal-circle" size={moderateScale(14)} color={T.muted} />
                        <Text style={{ marginLeft: scale(6), color: T.muted, fontSize: moderateScale(11), fontWeight: "700" }}>
                            Support is typing…
                        </Text>
                    </View>
                </View>
            ) : null}

            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === "ios" ? "padding" : undefined}
                keyboardVerticalOffset={Platform.OS === "ios" ? 8 : 0}
            >
                <FlatList
                    ref={listRef}
                    data={dataWithSeparators}
                    keyExtractor={(item) => item.id}
                    renderItem={renderItem}
                    inverted
                    onScroll={onScroll}
                    scrollEventThrottle={16}
                    contentContainerStyle={{ paddingTop: verticalScale(8), paddingHorizontal: scale(12) }}
                    showsVerticalScrollIndicator={false}
                />

                {queuedListing ? (
                    <View style={{ paddingHorizontal: scale(12), marginBottom: verticalScale(6) }}>
                        <View style={{ flexDirection: "row", justifyContent: "flex-end" }}>
                            <ListingCard
                                listing={queuedListing}
                                T={T}
                                navigation={navigation}
                                setInput={setInput}
                            />
                        </View>
                    </View>
                ) : null}

                <Animated.View
                    style={{
                        position: "absolute",
                        right: scale(16),
                        bottom: verticalScale(72),
                        opacity: fade,
                        transform: [{ translateY: fade.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }],
                    }}
                >
                    <TouchableOpacity
                        onPress={scrollToBottom}
                        style={[styles.fab, { backgroundColor: T.elevated, borderColor: T.border }]}
                    >
                        <MaterialCommunityIcons name="arrow-down" size={moderateScale(18)} color={T.onBackground} />
                    </TouchableOpacity>
                </Animated.View>

                <View style={[styles.composerWrap, { backgroundColor: T.elevated, borderTopColor: T.border }]}>
                    <TouchableOpacity style={[styles.sendBtn, { backgroundColor: T.surface }]} onPress={onAttach}>
                        <MaterialCommunityIcons name="paperclip" size={moderateScale(18)} color={T.onBackground} />
                    </TouchableOpacity>

                    <View style={[styles.inputWrap, { backgroundColor: T.surface, borderColor: T.border }]}>
                        <TextInput
                            value={input}
                            onChangeText={setInput}
                            placeholder="Write a message…"
                            placeholderTextColor={T.muted}
                            style={{ flex: 1, color: T.onBackground, fontWeight: "700", paddingVertical: 0 }}
                            multiline
                        />
                    </View>


                    <TouchableOpacity
                        style={[styles.sendBtn, { backgroundColor: T.primary }]}
                        onPress={onSend}
                        activeOpacity={0.9}
                    >
                        <MaterialCommunityIcons name="send" size={moderateScale(16)} color={T.onPrimary} />
                    </TouchableOpacity>

                </View>
            </KeyboardAvoidingView>

            <OptionsSheet
                open={menuOpen}
                onClose={() => setMenuOpen(false)}
                T={T}
                options={[
                    { icon: "account-cancel-outline", title: "Block", subtitle: "Stop receiving messages from this user", onPress: onBlock },
                    { icon: "alert-octagon-outline", title: "Report", subtitle: "Flag this conversation for review", onPress: onReport },
                ]}
            />

            <ConfirmModal
                open={blockOpen}
                onCancel={() => setBlockOpen(false)}
                onConfirm={() => {
                    setBlockOpen(false);
                }}
                T={T}
                icon="account-cancel-outline"
                title="Block this user?"
                message="You won’t receive messages from this user. You can unblock later from settings."
                confirmLabel="Block"
                confirmTone="danger"
            />

            <ConfirmModal
                open={reportOpen}
                onCancel={() => setReportOpen(false)}
                onConfirm={() => {
                    setReportOpen(false);
                }}
                T={T}
                icon="alert-octagon-outline"
                title="Report conversation?"
                message="We’ll review this chat for guideline violations. Thanks for helping keep the community safe."
                confirmLabel="Report"
                confirmTone="warning"
            />

        </SafeAreaView>
    );
}
function OptionsSheet({ open, onClose, T, options = [] }) {
    const slide = React.useRef(new Animated.Value(0)).current;

    React.useEffect(() => {
        Animated.timing(slide, {
            toValue: open ? 1 : 0,
            duration: 220,
            useNativeDriver: true,
        }).start();
    }, [open]);

    if (!open) return null;

    const translateY = slide.interpolate({ inputRange: [0, 1], outputRange: [300, 0] });
    const backdropOpacity = slide.interpolate({ inputRange: [0, 1], outputRange: [0, 0.5] });

    return (
        <Animated.View style={{ ...StyleSheet.absoluteFillObject, zIndex: 50 }}>
            <Animated.View style={{ flex: 1, backgroundColor: T.onBackground, opacity: backdropOpacity }} />
            <TouchableOpacity style={{ ...StyleSheet.absoluteFillObject }} activeOpacity={1} onPress={onClose} />
            <Animated.View style={{ position: "absolute", left: 0, right: 0, bottom: 0, transform: [{ translateY }] }}>
                <View
                    style={{
                        margin: scale(12),
                        marginBottom: scale(18),
                        backgroundColor: T.elevated,
                        borderRadius: scale(18),
                        borderWidth: 1,
                        borderColor: T.border,
                        paddingVertical: verticalScale(10),
                        paddingHorizontal: scale(12),
                    }}
                >
                    <View style={{ alignSelf: "center", width: scale(38), height: verticalScale(4), borderRadius: 2, backgroundColor: T.border, marginBottom: verticalScale(8) }} />
                    {options.map((opt, idx) => (
                        <TouchableOpacity
                            key={idx}
                            onPress={opt.onPress}
                            activeOpacity={0.9}
                            style={{
                                borderWidth: 1,
                                borderColor: T.border,
                                backgroundColor: T.surface,
                                borderRadius: scale(12),
                                paddingVertical: verticalScale(10),
                                paddingHorizontal: scale(10),
                                flexDirection: "row",
                                alignItems: "center",
                                marginTop: idx === 0 ? 0 : verticalScale(8),
                            }}
                        >
                            <View style={{ width: scale(36), height: scale(36), borderRadius: scale(10), backgroundColor: T.elevated, alignItems: "center", justifyContent: "center", marginRight: scale(10), borderWidth: 1, borderColor: T.border }}>
                                <MaterialCommunityIcons name={opt.icon} size={moderateScale(18)} color={T.onBackground} />
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={{ color: T.onBackground, fontWeight: "800", fontSize: moderateScale(13) }}>{opt.title}</Text>
                                {!!opt.subtitle && <Text style={{ color: T.muted, marginTop: verticalScale(2) }}>{opt.subtitle}</Text>}
                            </View>
                            <MaterialCommunityIcons name="chevron-right" size={moderateScale(22)} color={T.muted} />
                        </TouchableOpacity>
                    ))}

                    <TouchableOpacity
                        onPress={onClose}
                        activeOpacity={0.9}
                        style={{
                            height: verticalScale(44),
                            marginTop: verticalScale(12),
                            borderRadius: scale(12),
                            borderWidth: 1,
                            borderColor: T.border,
                            backgroundColor: T.surface,
                            alignItems: "center",
                            justifyContent: "center",
                            flexDirection: "row",
                        }}
                    >
                        <MaterialCommunityIcons name="close" size={moderateScale(16)} color={T.onBackground} />
                        <Text style={{ marginLeft: scale(6), fontWeight: "800", fontSize: moderateScale(12), color: T.onBackground }}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            </Animated.View>
        </Animated.View>
    );
}

function ConfirmModal({
    open,
    onCancel,
    onConfirm,
    T,
    icon = "alert-circle-outline",
    title = "Are you sure?",
    message = "",
    confirmLabel = "Confirm",
    cancelLabel = "Cancel",
    confirmTone = "primary",
}) {
    const scaleAnim = React.useRef(new Animated.Value(0.9)).current;
    const fadeAnim = React.useRef(new Animated.Value(0)).current;

    React.useEffect(() => {
        if (open) {
            Animated.parallel([
                Animated.timing(fadeAnim, { toValue: 1, duration: 180, useNativeDriver: true }),
                Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, friction: 6 }),
            ]).start();
        } else {
            fadeAnim.setValue(0);
            scaleAnim.setValue(0.9);
        }
    }, [open]);

    if (!open) return null;

    const toneMap = {
        primary: { bg: T.primary, fg: T.onPrimary, bd: T.primary },
        info: { bg: T.info, fg: T.onPrimary, bd: T.info },
        warning: { bg: T.warning, fg: T.onPrimary, bd: T.warning },
        danger: { bg: T.error, fg: T.onPrimary, bd: T.error },
    };
    const tone = toneMap[confirmTone] || toneMap.primary;

    return (
        <Animated.View style={{ ...StyleSheet.absoluteFillObject, zIndex: 60 }}>
            <Animated.View style={{ flex: 1, backgroundColor: T.onBackground, opacity: fadeAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 0.4] }) }} />
            <TouchableOpacity onPress={onCancel} activeOpacity={1} style={{ ...StyleSheet.absoluteFillObject }} />

            <View style={{ ...StyleSheet.absoluteFillObject, alignItems: "center", justifyContent: "center", padding: scale(16) }}>
                <Animated.View
                    style={{
                        width: "100%",
                        transform: [{ scale: scaleAnim }],
                        backgroundColor: T.elevated,
                        borderRadius: scale(16),
                        borderWidth: 1,
                        borderColor: T.border,
                        padding: scale(14),
                        elevation: 12,
                    }}
                >
                    <View style={{ alignSelf: "center", width: scale(48), height: scale(48), borderRadius: scale(12), backgroundColor: T.surface, borderWidth: 1, borderColor: T.border, alignItems: "center", justifyContent: "center", marginBottom: verticalScale(8) }}>
                        <MaterialCommunityIcons name={icon} size={moderateScale(22)} color={tone.bg} />
                    </View>

                    <Text style={{ color: T.onBackground, fontWeight: "800", fontSize: moderateScale(16), textAlign: "center" }}>
                        {title}
                    </Text>
                    {!!message && (
                        <Text style={{ color: T.muted, textAlign: "center", marginTop: verticalScale(6), lineHeight: 20 }}>
                            {message}
                        </Text>
                    )}

                    <View style={{ flexDirection: "row", marginTop: verticalScale(14), gap: scale(10) }}>
                        <TouchableOpacity
                            onPress={onCancel}
                            activeOpacity={0.9}
                            style={{
                                flex: 1,
                                height: verticalScale(44),
                                borderRadius: scale(12),
                                borderWidth: 1,
                                borderColor: T.border,
                                backgroundColor: T.surface,
                                alignItems: "center",
                                justifyContent: "center",
                                flexDirection: "row",
                            }}
                        >
                            <MaterialCommunityIcons name="close" size={moderateScale(16)} color={T.onBackground} />
                            <Text style={{ marginLeft: scale(6), fontWeight: "800", fontSize: moderateScale(13), color: T.onBackground }}>
                                {cancelLabel}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={onConfirm}
                            activeOpacity={0.9}
                            style={{
                                flex: 1,
                                height: verticalScale(44),
                                borderRadius: scale(12),
                                borderWidth: 1,
                                borderColor: tone.bd,
                                backgroundColor: tone.bg,
                                alignItems: "center",
                                justifyContent: "center",
                                flexDirection: "row",
                            }}
                        >
                            <MaterialCommunityIcons name="check" size={moderateScale(16)} color={tone.fg} />
                            <Text style={{ marginLeft: scale(6), fontWeight: "800", fontSize: moderateScale(13), color: tone.fg }}>
                                {confirmLabel}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </Animated.View>
            </View>
        </Animated.View>
    );
}




function ListingCard({ listing, T, navigation, setInput }) {
    if (!listing) return null;

    return (
        <View style={[styles.cardBox, { backgroundColor: T.elevated, borderColor: T.border }]}>
            <View style={{ position: "relative" }}>
                <Image source={listing?.img ? listing.img : undefined} style={styles.cardImg} resizeMode="cover" />
                {listing?.verified ? (
                    <View style={[styles.verifyBadge, { backgroundColor: T.success }]}>
                        <MaterialCommunityIcons name="shield-check" size={moderateScale(12)} color={T.onPrimary} />
                        <Text style={[styles.verifyTxt, { color: T.onPrimary }]}>Verified</Text>
                    </View>
                ) : null}
            </View>

            <View style={{ padding: scale(10) }}>
                <Text style={[styles.cardTitle, { color: T.accent }]} numberOfLines={1}>
                    {listing?.title || "Property"}
                </Text>
                {!!listing?.area && (
                    <Text style={[styles.cardArea, { color: T.muted }]} numberOfLines={1}>{listing.area}</Text>
                )}

                <View style={styles.cardMetaRow}>
                    <Text style={[styles.price, { color: T.onBackground }]}>{listing?.price || "—"}</Text>

                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                        {listing?.rating ? (
                            <>
                                <MaterialCommunityIcons name="star" size={moderateScale(14)} color="#FFD166" />
                                <Text style={[styles.metaSmall, { color: T.onBackground }]}>{Number(listing.rating).toFixed(1)}</Text>
                            </>
                        ) : null}
                        {!!listing?.distance && (
                            <>
                                <MaterialCommunityIcons
                                    name="map-marker"
                                    size={moderateScale(14)}
                                    color={T.onBackground}
                                    style={{ marginLeft: scale(8) }}
                                />
                                <Text style={[styles.metaSmall, { color: T.onBackground }]}>{listing.distance}</Text>
                            </>
                        )}
                    </View>
                </View>

                <View style={styles.actionRow}>
                    <TouchableOpacity
                        style={[styles.detailBtn, { borderColor: T.border }]}
                        onPress={() => navigation?.navigate?.("PropertyDetailScreen", { id: listing?.id })}
                        activeOpacity={0.9}
                    >
                        <Text style={[styles.outlineTxt, { color: T.onBackground }]}>Details</Text>
                    </TouchableOpacity>
                </View>

            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        paddingVertical: verticalScale(10),
        flexDirection: "row",
        alignItems: "center",
    },
    headerImage: {
        width: scale(28),
        height: scale(28),
        borderRadius: scale(6),

    },
    title: { fontSize: moderateScale(16), fontWeight: "800" },

    row: {
        marginVertical: verticalScale(4),
        flexDirection: "row",
        alignItems: "flex-end",
    },
    iconBtn: {
        width: scale(36),
        height: verticalScale(36),
        borderRadius: scale(10),
        alignItems: "center",
        justifyContent: "center",
    },
    iconBtn1: {
        width: scale(36),
        height: verticalScale(30),
        borderRadius: scale(10),
        alignItems: "center",
        justifyContent: "center",
    },
    avatar: {
        width: scale(28),
        height: scale(28),
        borderRadius: scale(8),
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center",
    },
    bubble: {
        borderWidth: 1,
        borderRadius: scale(14),
        paddingHorizontal: scale(10),
        paddingVertical: verticalScale(8),
    },
    image: {
        width: scale(220),
        height: verticalScale(140),
        borderRadius: scale(10),
        marginBottom: verticalScale(6),
    },
    metaRow: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-end",
        marginTop: verticalScale(4),
    },

    separator: {
        alignSelf: "center",
        paddingHorizontal: scale(10),
        paddingVertical: verticalScale(4),
        borderRadius: scale(20),
        borderWidth: 1,
        marginVertical: verticalScale(6),
    },

    composerWrap: {
        borderTopWidth: 1,
        paddingHorizontal: scale(10),
        paddingVertical: verticalScale(8),
        flexDirection: "row",
        alignItems: "flex-end",
    },
    cIcon: {
        width: scale(36),
        height: scale(36),
        borderRadius: scale(10),
        alignItems: "center",
        justifyContent: "center",
        marginHorizontal: scale(4),
    },
    inputWrap: {
        flex: 1,
        minHeight: verticalScale(40),
        maxHeight: verticalScale(120),
        borderWidth: 1,
        borderRadius: scale(12),
        paddingHorizontal: scale(10),
        paddingVertical: verticalScale(8),
        marginHorizontal: scale(6),
    },
    sendBtn: {
        height: verticalScale(40),
        borderRadius: scale(12),
        paddingHorizontal: scale(14),
        alignItems: "center",
        justifyContent: "center",
        marginLeft: scale(4),
        flexDirection: "row",
    },

    fab: {
        width: scale(36),
        height: scale(36),
        borderRadius: scale(18),
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center",
        elevation: 2,
    },








    cardBox: {
        borderRadius: scale(14),
        borderWidth: 1,
        overflow: "hidden",
        marginBottom: verticalScale(10),
        maxWidth: "88%",
        alignSelf: "flex-end",
    },

    cardImg: { width: "100%", height: verticalScale(110) },
    verifyBadge: {
        position: "absolute",
        left: scale(8),
        top: scale(8),
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: scale(8),
        paddingVertical: verticalScale(4),
        borderRadius: scale(20),
    },
    verifyTxt: { marginLeft: scale(4), fontSize: moderateScale(10), fontWeight: "700" },
    cardTitle: { fontWeight: "800", fontSize: moderateScale(14) },
    cardArea: { marginTop: verticalScale(2), fontSize: moderateScale(11) },
    cardMetaRow: {
        marginTop: verticalScale(8),
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    metaSmall: { marginLeft: scale(4), fontSize: moderateScale(12), fontWeight: "700" },
    price: { fontWeight: "800", fontSize: moderateScale(13) },
    actionRow: {
        marginTop: verticalScale(10),
    },
    outlineBtn: {
        flex: 1,
        height: verticalScale(32),
        borderRadius: scale(8),
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center",
        marginRight: scale(8),
    },
    outlineTxt: { fontWeight: "800", fontSize: moderateScale(12) },
    fillBtn: {
        flex: 1,
        height: verticalScale(32),
        borderRadius: scale(8),
        alignItems: "center",
        justifyContent: "center",
    },
    fillTxt: { fontWeight: "800", fontSize: moderateScale(12) },
    detailBtn: {
        width: '100%',
        height: verticalScale(36),
        borderRadius: scale(8),
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center",
    },
});
