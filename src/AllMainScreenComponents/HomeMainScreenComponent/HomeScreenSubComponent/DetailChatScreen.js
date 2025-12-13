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
    Dimensions,
    Easing,
    Keyboard,
    Modal,
    ScrollView,
} from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { useTheme } from "../../../Constant/theme";
import ImageIcon from "../../../Assets/Images/images.jpg";
import { useRoute } from "@react-navigation/native";
import LinearGradient from "react-native-linear-gradient";
import EmojiSelector from "react-native-emoji-selector";
import ImageView from "react-native-image-viewing";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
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
    {
        id: "m7",
        userId: peer,
        text: "Can you also share the floor plan?",
        createdAt: now - 1000 * 60 * 20,
        status: "read",
    },
    {
        id: "m8",
        userId: me,
        text: "Sure, I'll upload it in the next 30 minutes.",
        createdAt: now - 1000 * 60 * 15,
        status: "delivered",
    },
];

const isSameDay = (a, b) => {
    const A = new Date(a),
        B = new Date(b);
    return (
        A.getFullYear() === B.getFullYear() &&
        A.getMonth() === B.getMonth() &&
        A.getDate() === B.getDate()
    );
};

const fmtDate = (ts) => {
    const d = new Date(ts);
    return d.toLocaleDateString(undefined, {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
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
    const [menuOpen, setMenuOpen] = useState(false);
    const [blockOpen, setBlockOpen] = useState(false);
    const [reportOpen, setReportOpen] = useState(false);
    const [queuedListing, setQueuedListing] = useState(
        route?.params?.listing ?? null
    );
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);

    // Image gallery state
    const [imageGalleryVisible, setImageGalleryVisible] = useState(false);
    const [imageGalleryIndex, setImageGalleryIndex] = useState(0);
    const [imagesForGallery, setImagesForGallery] = useState([]);

    // Animation refs
    const listRef = useRef(null);
    const headerAnim = useRef(new Animated.Value(0)).current;
    const inputAnim = useRef(new Animated.Value(0)).current;
    const messageAnim = useRef(new Animated.Value(0)).current;
    const scrollIndicator = useRef(new Animated.Value(0)).current;
    const typingIndicator = useRef(new Animated.Value(0)).current;

    // Initialize animations
    useEffect(() => {
        Animated.stagger(150, [
            Animated.spring(headerAnim, {
                toValue: 1,
                tension: 80,
                friction: 8,
                useNativeDriver: true,
            }),
            Animated.spring(messageAnim, {
                toValue: 1,
                tension: 70,
                friction: 7,
                useNativeDriver: true,
            }),
            Animated.spring(inputAnim, {
                toValue: 1,
                tension: 60,
                friction: 6,
                useNativeDriver: true,
            }),
        ]).start();
    }, []);

    // Typing indicator animation
    useEffect(() => {
        const t1 = setTimeout(() => setTyping(true), 1200);
        const t2 = setTimeout(() => setTyping(false), 4200);

        if (typing) {
            Animated.loop(
                Animated.sequence([
                    Animated.timing(typingIndicator, {
                        toValue: 1,
                        duration: 500,
                        easing: Easing.inOut(Easing.ease),
                        useNativeDriver: true,
                    }),
                    Animated.timing(typingIndicator, {
                        toValue: 0,
                        duration: 500,
                        easing: Easing.inOut(Easing.ease),
                        useNativeDriver: true,
                    }),
                ])
            ).start();
        } else {
            typingIndicator.setValue(0);
        }

        return () => {
            clearTimeout(t1);
            clearTimeout(t2);
        };
    }, [typing]);

    // Prepare images for gallery when component mounts
    useEffect(() => {
        const imageMessages = messages.filter(msg => msg.image);
        const images = imageMessages.map(msg => ({
            uri: msg.image,
            id: msg.id,
            createdAt: msg.createdAt,
        }));
        setImagesForGallery(images);
    }, [messages]);

    const onBlock = () => {
        setMenuOpen(false);
        setBlockOpen(true);
    };
    const onReport = () => {
        setMenuOpen(false);
        setReportOpen(true);
    };

    const dataWithSeparators = useMemo(() => {
        const out = [];
        let last;
        for (let i = 0; i < messages.length; i++) {
            const m = messages[i];
            if (!last || !isSameDay(last.createdAt, m.createdAt)) {
                out.push({
                    type: "separator",
                    id: `sep-${m.id}`,
                    createdAt: m.createdAt,
                });
            }
            out.push({ ...m, type: m.type || "msg" });
            last = m;
        }
        return out.sort((a, b) => b.createdAt - a.createdAt);
    }, [messages]);

    useEffect(() => {
        setQueuedListing(route?.params?.listing ?? null);
    }, [route?.params?.listing]);

    useEffect(() => {
        const listing = route?.params?.listing;
        const draft = route?.params?.draft;
        if (draft) {
            setInput(draft);
        } else if (listing) {
            setInput(
                `I want to book ${listing?.title || "this property"
                } (${listing?.price || ""}).`
            );
        }
    }, [route?.params?.listing, route?.params?.draft]);

    const onSend = () => {
        const text = input.trim();
        if (!text && !queuedListing) return;

        if (queuedListing) {
            const listingMsg = {
                id: `list-${Date.now()}`,
                userId: me,
                type: "listing",
                listing: queuedListing,
                createdAt: Date.now() - 1,
                status: "sent",
            };
            setMessages((prev) => [...prev, listingMsg]);
            setQueuedListing(null);
        }

        if (text) {
            const newMsg = {
                id: `m${Date.now()}`,
                userId: me,
                text,
                createdAt: Date.now(),
                status: "sent",
            };
            setMessages((prev) => [...prev, newMsg]);
        }

        setInput("");
        setShowEmojiPicker(false);
        scrollToBottom();
    };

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

        // Update images for gallery
        setImagesForGallery(prev => [...prev, {
            uri: "https://picsum.photos/600/400?random=2",
            id: newMsg.id,
            createdAt: newMsg.createdAt,
        }]);
    };

    const onScroll = (e) => {
        const y = e.nativeEvent.contentOffset.y;
        Animated.timing(scrollIndicator, {
            toValue: y > 200 ? 1 : 0,
            duration: 200,
            useNativeDriver: true,
        }).start();
    };

    const scrollToBottom = () => {
        listRef.current?.scrollToOffset?.({ offset: 0, animated: true });
    };

    // Function to open image in gallery
    const openImageGallery = (imageUri) => {
        const index = imagesForGallery.findIndex(img => img.uri === imageUri);
        if (index !== -1) {
            setImageGalleryIndex(index);
            setImageGalleryVisible(true);
        }
    };

    const renderItem = ({ item, index }) => {
        if (item.type === "separator") {
            const label = fmtDate(item.createdAt);
            return (
                <Animated.View
                    style={[
                        styles.separator,
                        {
                            backgroundColor: T.elevated,
                            borderColor: T.border,
                            opacity: messageAnim,
                            transform: [
                                {
                                    translateY: messageAnim.interpolate({
                                        inputRange: [0, 1],
                                        outputRange: [20, 0],
                                    }),
                                },
                            ],
                        },
                    ]}
                >
                    <Text
                        style={{
                            color: T.muted,
                            fontWeight: "700",
                            fontSize: moderateScale(11),
                        }}
                    >
                        {label}
                    </Text>
                </Animated.View>
            );
        }

        if (item.type === "listing") {
            return (
                <Animated.View
                    style={{
                        opacity: messageAnim,
                        transform: [
                            {
                                translateY: messageAnim.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [20, 0],
                                }),
                            },
                        ],
                    }}
                >
                    <View
                        style={{
                            flexDirection: "row",
                            justifyContent: "flex-end",
                            marginVertical: verticalScale(8),
                        }}
                    >
                        <ListingCard
                            listing={item.listing}
                            T={T}
                            navigation={navigation}
                            setInput={setInput}
                        />
                    </View>
                </Animated.View>
            );
        }

        const isMe = item.userId === me;
        const next = dataWithSeparators[index + 1];
        const showAvatar =
            !isMe &&
            (!next ||
                next.type !== "msg" ||
                next.userId !== item.userId ||
                Math.abs(item.createdAt - next.createdAt) >
                5 * 60 * 1000);

        return (
            <Animated.View
                style={[
                    styles.row,
                    {
                        justifyContent: isMe ? "flex-end" : "flex-start",
                        opacity: messageAnim,
                        transform: [
                            {
                                translateY: messageAnim.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [20, 0],
                                }),
                            },
                        ],
                    },
                ]}
            >
                {!isMe && showAvatar && (
                    <View style={styles.avatarContainer}>
                        <View
                            style={[
                                styles.avatar,
                                {
                                    backgroundColor: T.primary + "20",
                                    borderColor: T.primary,
                                },
                            ]}
                        >
                            <MaterialCommunityIcons
                                name="account"
                                size={moderateScale(16)}
                                color={T.primary}
                            />
                        </View>
                    </View>
                )}

                {!isMe && !showAvatar && (
                    <View style={{ width: scale(40) }} />
                )}

                <View
                    style={[
                        styles.messageWrapper,
                        {
                            alignItems: isMe
                                ? "flex-end"
                                : "flex-start",
                        },
                    ]}
                >
                    {!isMe && showAvatar && (
                        <Text
                            style={[
                                styles.senderName,
                                { color: T.onBackground },
                            ]}
                        >
                            Support
                        </Text>
                    )}

                    <View style={styles.messageRow}>
                        <View
                            style={[
                                styles.bubble,
                                {
                                    alignSelf: isMe
                                        ? "flex-end"
                                        : "flex-start",
                                    backgroundColor: isMe
                                        ? T.primary
                                        : T.elevated,
                                    borderColor: isMe
                                        ? T.primary
                                        : T.border,
                                },
                            ]}
                        >
                            {item.image ? (
                                <TouchableOpacity
                                    onPress={() => openImageGallery(item.image)}
                                    activeOpacity={0.8}
                                >
                                    <View style={styles.imageContainer}>
                                        <Image
                                            source={{ uri: item.image }}
                                            style={styles.image}
                                            resizeMode="cover"
                                        />
                                        <LinearGradient
                                            colors={[
                                                "transparent",
                                                "rgba(0,0,0,0.1)",
                                            ]}
                                            style={styles.imageGradient}
                                        />
                                        {/* Tap indicator */}
                                        <View style={styles.imageTapIndicator}>
                                            <MaterialCommunityIcons
                                                name="magnify-plus-outline"
                                                size={moderateScale(20)}
                                                color="#FFFFFF"
                                            />
                                        </View>
                                    </View>
                                </TouchableOpacity>
                            ) : null}

                            {!!item.text && (
                                <Text
                                    style={{
                                        color: isMe
                                            ? T.onPrimary
                                            : T.onBackground,
                                        fontSize: moderateScale(14),
                                        lineHeight:
                                            moderateScale(20),
                                    }}
                                >
                                    {item.text}
                                </Text>
                            )}

                            <View style={styles.metaRow}>
                                <Text
                                    style={{
                                        color: isMe
                                            ? T.onPrimary + "CC"
                                            : T.muted,
                                        fontSize: moderateScale(11),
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
                                                : item.status ===
                                                    "delivered"
                                                    ? "check-all"
                                                    : "check"
                                        }
                                        size={moderateScale(12)}
                                        color={
                                            isMe
                                                ? T.onPrimary +
                                                "CC"
                                                : T.muted
                                        }
                                        style={{
                                            opacity:
                                                item.status ===
                                                    "read"
                                                    ? 1
                                                    : 0.7,
                                        }}
                                    />
                                ) : null}
                            </View>
                        </View>
                    </View>
                </View>
            </Animated.View>
        );
    };

    return (
        <SafeAreaView
            style={{ flex: 1, backgroundColor: T.background }}
        >
            <StatusBar
                barStyle={
                    themeName === "dark"
                        ? "light-content"
                        : "dark-content"
                }
                backgroundColor={T.background}
            />

            {/* Image Gallery Modal */}
            <ImageView
                images={imagesForGallery.map(img => ({ uri: img.uri }))}
                imageIndex={imageGalleryIndex}
                visible={imageGalleryVisible}
                onRequestClose={() => setImageGalleryVisible(false)}
                animationType="slide"
                backgroundColor={themeName === 'dark' ? 'rgba(0,0,0,0.9)' : 'rgba(255,255,255,0.98)'}
                swipeToCloseEnabled={true}
                doubleTapToZoomEnabled={true}
                FooterComponent={({ imageIndex }) => (
                    <View style={styles.galleryFooter}>
                        <Text style={[
                            styles.galleryFooterText,
                            { color: themeName === 'dark' ? '#FFF' : '#000' }
                        ]}>
                            {imageIndex + 1} / {imagesForGallery.length}
                        </Text>
                    </View>
                )}
            />

            {/* Animated Header */}
            <Animated.View
                style={[
                    styles.header,
                    {
                        backgroundColor: T.elevated,
                        opacity: headerAnim,
                        transform: [
                            {
                                translateY: headerAnim.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [-60, 0],
                                }),
                            },
                        ],
                    },
                ]}
            >
                <View style={styles.headerContent}>
                    <TouchableOpacity
                        style={[
                            styles.backButton,
                            { backgroundColor: T.surface },
                        ]}
                        onPress={() => navigation.goBack()}
                        activeOpacity={0.8}
                    >
                        <MaterialCommunityIcons
                            name="arrow-left"
                            size={moderateScale(22)}
                            color={T.onBackground}
                        />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.profileSection}
                        onPress={() => {
                            /* Navigate to profile */
                        }}
                        activeOpacity={0.8}
                    >
                        <View
                            style={[
                                styles.profileImageContainer,
                                { borderColor: T.primary },
                            ]}
                        >
                            <Image
                                source={ImageIcon}
                                resizeMode="cover"
                                style={styles.profileImage}
                            />
                            <View
                                style={[
                                    styles.onlineIndicator,
                                    {
                                        backgroundColor: online
                                            ? T.success
                                            : T.muted,
                                    },
                                ]}
                            />
                        </View>

                        <View style={styles.profileInfo}>
                            <Text
                                style={[
                                    styles.profileName,
                                    { color: T.onBackground },
                                ]}
                            >
                                Support Team
                            </Text>
                            <Text
                                style={[
                                    styles.profileStatus,
                                    { color: T.muted },
                                ]}
                            >
                                {online
                                    ? "Online"
                                    : "Offline"}{" "}
                                · replies in 5 min
                            </Text>
                        </View>
                    </TouchableOpacity>

                    <View style={styles.headerActions}>
                        <TouchableOpacity
                            style={[
                                styles.headerAction,
                                { backgroundColor: T.surface },
                            ]}
                            activeOpacity={0.8}
                        >
                            <MaterialCommunityIcons
                                name="phone"
                                size={moderateScale(20)}
                                color={T.primary}
                            />
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[
                                styles.headerAction,
                                { backgroundColor: T.surface },
                            ]}
                            onPress={() => setMenuOpen(true)}
                            activeOpacity={0.8}
                        >
                            <MaterialCommunityIcons
                                name="dots-vertical"
                                size={moderateScale(20)}
                                color={T.onBackground}
                            />
                        </TouchableOpacity>
                    </View>
                </View>
            </Animated.View>

            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={
                    Platform.OS === "ios" ? "padding" : undefined
                }
                keyboardVerticalOffset={
                    Platform.OS === "ios" ? 90 : 0
                }
            >
                {/* Chat Messages */}
                <FlatList
                    ref={listRef}
                    data={dataWithSeparators}
                    keyExtractor={(item) => item.id}
                    renderItem={renderItem}
                    inverted
                    onScroll={onScroll}
                    scrollEventThrottle={16}
                    contentContainerStyle={styles.messageList}
                    showsVerticalScrollIndicator={false}
                />

                {/* Queued Listing Preview */}
                {queuedListing && (
                    <Animated.View
                        style={[
                            styles.queuedListing,
                            {
                                backgroundColor: T.elevated,
                                borderColor: T.border,
                                opacity: inputAnim,
                                transform: [
                                    {
                                        translateY:
                                            inputAnim.interpolate(
                                                {
                                                    inputRange: [
                                                        0, 1,
                                                    ],
                                                    outputRange: [
                                                        20, 0,
                                                    ],
                                                }
                                            ),
                                    },
                                ],
                            },
                        ]}
                    >
                        <View
                            style={styles.queuedListingHeader}
                        >
                            <Text
                                style={[
                                    styles.queuedListingTitle,
                                    { color: T.onBackground },
                                ]}
                            >
                                Sending Property
                            </Text>
                            <TouchableOpacity
                                onPress={() =>
                                    setQueuedListing(null)
                                }
                            >
                                <MaterialCommunityIcons
                                    name="close"
                                    size={moderateScale(20)}
                                    color={T.muted}
                                />
                            </TouchableOpacity>
                        </View>
                        <ListingCard
                            listing={queuedListing}
                            T={T}
                            navigation={navigation}
                            setInput={setInput}
                            compact
                        />
                    </Animated.View>
                )}

                {/* Scroll to Bottom Button */}
                <Animated.View
                    style={{
                        position: "absolute",
                        right: scale(16),
                        bottom: verticalScale(100),
                        opacity: scrollIndicator,
                        transform: [
                            {
                                translateY:
                                    scrollIndicator.interpolate({
                                        inputRange: [0, 1],
                                        outputRange: [10, 0],
                                    }),
                            },
                            {
                                scale: scrollIndicator.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [0.8, 1],
                                }),
                            },
                        ],
                    }}
                >
                    <TouchableOpacity
                        onPress={scrollToBottom}
                        style={[
                            styles.scrollButton,
                            {
                                backgroundColor: T.primary,
                                shadowColor: T.primary,
                            },
                        ]}
                        activeOpacity={0.8}
                    >
                        <MaterialCommunityIcons
                            name="arrow-down"
                            size={moderateScale(20)}
                            color={T.onPrimary}
                        />
                    </TouchableOpacity>
                </Animated.View>

                {/* Emoji Picker - FIXED VERSION */}
                {showEmojiPicker && (
                    <View
                        style={[
                            styles.emojiPickerContainer,
                            {
                                backgroundColor: T.elevated,
                                borderTopColor: T.border,
                                height: verticalScale(250),
                            },
                        ]}
                    >
                        <EmojiSelector
                            onEmojiSelected={(emoji) =>
                                setInput((prev) => prev + emoji)
                            }
                            showSearchBar={false}
                            showTabs={true}
                            showSectionTitles={false}
                            columns={8}
                            category='all'
                            theme={themeName === 'dark' ? 'dark' : 'light'}
                        />
                    </View>
                )}

                {/* Message Input */}
                <Animated.View
                    style={[
                        styles.inputContainer,
                        {
                            backgroundColor: T.elevated,
                            borderTopColor: T.border,
                            opacity: inputAnim,
                            transform: [
                                {
                                    translateY:
                                        inputAnim.interpolate({
                                            inputRange: [0, 1],
                                            outputRange: [30, 0],
                                        }),
                                },
                            ],
                        },
                    ]}
                >
                    <View style={styles.inputWrapper}>
                        <TouchableOpacity
                            style={[
                                styles.attachmentButton,
                                { backgroundColor: T.surface },
                            ]}
                            onPress={onAttach}
                            activeOpacity={0.8}
                        >
                            <MaterialCommunityIcons
                                name="paperclip"
                                size={moderateScale(22)}
                                color={T.onBackground}
                            />
                        </TouchableOpacity>

                        <View
                            style={[
                                styles.textInputContainer,
                                {
                                    backgroundColor: T.surface,
                                    borderColor: T.border,
                                },
                            ]}
                        >
                            <TextInput
                                value={input}
                                onChangeText={setInput}
                                placeholder="Type a message..."
                                placeholderTextColor={T.muted}
                                style={[
                                    styles.textInput,
                                    { color: T.onBackground },
                                ]}
                                multiline
                                maxHeight={verticalScale(100)}
                                onFocus={() =>
                                    setShowEmojiPicker(false)
                                }
                            />
                            <TouchableOpacity
                                style={styles.emojiButton}
                                activeOpacity={0.7}
                                onPress={() => {
                                    if (showEmojiPicker) {
                                        setShowEmojiPicker(false);
                                    } else {
                                        Keyboard.dismiss();
                                        setShowEmojiPicker(true);
                                    }
                                }}
                            >
                                <MaterialCommunityIcons
                                    name={
                                        showEmojiPicker
                                            ? "keyboard-outline"
                                            : "emoticon-outline"
                                    }
                                    size={moderateScale(22)}
                                    color={T.muted}
                                />
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity
                            style={[
                                styles.sendButton,
                                {
                                    backgroundColor:
                                        input.trim() ||
                                            queuedListing
                                            ? T.primary
                                            : T.disabled,
                                },
                            ]}
                            onPress={onSend}
                            activeOpacity={0.9}
                            disabled={
                                !input.trim() && !queuedListing
                            }
                        >
                            <MaterialCommunityIcons
                                name="send"
                                size={moderateScale(20)}
                                color={
                                    input.trim() || queuedListing
                                        ? T.onPrimary
                                        : T.onBackground
                                }
                            />
                        </TouchableOpacity>
                    </View>
                </Animated.View>
            </KeyboardAvoidingView>

            {/* Modals */}
            <OptionsSheet
                open={menuOpen}
                onClose={() => setMenuOpen(false)}
                T={T}
                options={[
                    {
                        icon: "account-cancel-outline",
                        title: "Block",
                        subtitle:
                            "Stop receiving messages from this user",
                        onPress: onBlock,
                        color: T.error,
                    },
                    {
                        icon: "alert-octagon-outline",
                        title: "Report",
                        subtitle:
                            "Flag this conversation for review",
                        onPress: onReport,
                        color: T.warning,
                    },
                ]}
            />

            <ConfirmModal
                open={blockOpen}
                onCancel={() => setBlockOpen(false)}
                onConfirm={() => setBlockOpen(false)}
                T={T}
                icon="account-cancel-outline"
                title="Block this user?"
                message="You won't receive messages from this user. You can unblock later from settings."
                confirmLabel="Block"
                confirmTone="danger"
            />

            <ConfirmModal
                open={reportOpen}
                onCancel={() => setReportOpen(false)}
                onConfirm={() => setReportOpen(false)}
                T={T}
                icon="alert-octagon-outline"
                title="Report conversation?"
                message="We'll review this chat for guideline violations. Thanks for helping keep the community safe."
                confirmLabel="Report"
                confirmTone="warning"
            />
        </SafeAreaView>
    );
}


function OptionsSheet({ open, onClose, T, options = [] }) {
    const slide = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.timing(slide, {
            toValue: open ? 1 : 0,
            duration: 300,
            useNativeDriver: true,
        }).start();
    }, [open]);

    if (!open) return null;

    const translateY = slide.interpolate({
        inputRange: [0, 1],
        outputRange: [300, 0],
    });
    const backdropOpacity = slide.interpolate({
        inputRange: [0, 1],
        outputRange: [0, 0.5],
    });

    return (
        <Animated.View
            style={{ ...StyleSheet.absoluteFillObject, zIndex: 50 }}
        >
            <Animated.View
                style={{
                    flex: 1,
                    backgroundColor: T.onBackground,
                    opacity: backdropOpacity,
                }}
            />
            <TouchableOpacity
                style={{ ...StyleSheet.absoluteFillObject }}
                activeOpacity={1}
                onPress={onClose}
            />

            <Animated.View
                style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    bottom: 0,
                    transform: [{ translateY }],
                }}
            >
                <View
                    style={{
                        margin: scale(16),
                        marginBottom: scale(24),
                        backgroundColor: T.elevated,
                        borderRadius: scale(20),
                        borderWidth: 1,
                        borderColor: T.border,
                        paddingVertical: verticalScale(16),
                        paddingHorizontal: scale(16),
                        ...Platform.select({
                            ios: {
                                shadowColor: "#000",
                                shadowOffset: {
                                    width: 0,
                                    height: -4,
                                },
                                shadowOpacity: 0.1,
                                shadowRadius: 12,
                            },
                            android: {
                                elevation: 8,
                            },
                        }),
                    }}
                >
                    <View
                        style={{
                            alignSelf: "center",
                            width: scale(40),
                            height: verticalScale(4),
                            borderRadius: 2,
                            backgroundColor: T.border,
                            marginBottom: verticalScale(12),
                        }}
                    />

                    {options.map((opt, idx) => (
                        <TouchableOpacity
                            key={idx}
                            onPress={opt.onPress}
                            activeOpacity={0.9}
                            style={{
                                backgroundColor: T.surface,
                                borderRadius: scale(14),
                                paddingVertical: verticalScale(14),
                                paddingHorizontal: scale(16),
                                flexDirection: "row",
                                alignItems: "center",
                                marginTop:
                                    idx === 0
                                        ? 0
                                        : verticalScale(10),
                                borderWidth: 1,
                                borderColor: T.border,
                            }}
                        >
                            <View
                                style={{
                                    width: scale(40),
                                    height: scale(40),
                                    borderRadius: scale(12),
                                    backgroundColor:
                                        opt.color + "20",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    marginRight: scale(12),
                                    borderWidth: 1,
                                    borderColor:
                                        opt.color + "40",
                                }}
                            >
                                <MaterialCommunityIcons
                                    name={opt.icon}
                                    size={moderateScale(20)}
                                    color={opt.color}
                                />
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text
                                    style={{
                                        color: T.onBackground,
                                        fontWeight: "700",
                                        fontSize:
                                            moderateScale(15),
                                    }}
                                >
                                    {opt.title}
                                </Text>
                                {!!opt.subtitle && (
                                    <Text
                                        style={{
                                            color: T.muted,
                                            marginTop:
                                                verticalScale(4),
                                            fontSize:
                                                moderateScale(12),
                                        }}
                                    >
                                        {opt.subtitle}
                                    </Text>
                                )}
                            </View>
                            <MaterialCommunityIcons
                                name="chevron-right"
                                size={moderateScale(24)}
                                color={T.muted}
                            />
                        </TouchableOpacity>
                    ))}

                    <TouchableOpacity
                        onPress={onClose}
                        activeOpacity={0.9}
                        style={{
                            height: verticalScale(48),
                            marginTop: verticalScale(16),
                            borderRadius: scale(14),
                            borderWidth: 1,
                            borderColor: T.border,
                            backgroundColor: T.surface,
                            alignItems: "center",
                            justifyContent: "center",
                            flexDirection: "row",
                        }}
                    >
                        <MaterialCommunityIcons
                            name="close"
                            size={moderateScale(18)}
                            color={T.onBackground}
                        />
                        <Text
                            style={{
                                marginLeft: scale(8),
                                fontWeight: "700",
                                fontSize: moderateScale(14),
                                color: T.onBackground,
                            }}
                        >
                            Cancel
                        </Text>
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
    const scaleAnim = useRef(new Animated.Value(0.9)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (open) {
            Animated.parallel([
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 200,
                    useNativeDriver: true,
                }),
                Animated.spring(scaleAnim, {
                    toValue: 1,
                    useNativeDriver: true,
                    friction: 6,
                }),
            ]).start();
        } else {
            fadeAnim.setValue(0);
            scaleAnim.setValue(0.9);
        }
    }, [open]);

    if (!open) return null;

    const toneMap = {
        primary: {
            bg: T.primary,
            fg: T.onPrimary,
            bd: T.primary,
        },
        info: { bg: T.info, fg: T.onPrimary, bd: T.info },
        warning: {
            bg: T.warning,
            fg: T.onPrimary,
            bd: T.warning,
        },
        danger: { bg: T.error, fg: T.onPrimary, bd: T.error },
    };
    const tone = toneMap[confirmTone] || toneMap.primary;

    return (
        <Animated.View
            style={{ ...StyleSheet.absoluteFillObject, zIndex: 60 }}
        >
            <Animated.View
                style={{
                    flex: 1,
                    backgroundColor: T.onBackground,
                    opacity: fadeAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, 0.4],
                    }),
                }}
            />

            <TouchableOpacity
                onPress={onCancel}
                activeOpacity={1}
                style={{ ...StyleSheet.absoluteFillObject }}
            />

            <View
                style={{
                    ...StyleSheet.absoluteFillObject,
                    alignItems: "center",
                    justifyContent: "center",
                    padding: scale(20),
                }}
            >
                <Animated.View
                    style={{
                        width: "100%",
                        transform: [{ scale: scaleAnim }],
                        backgroundColor: T.elevated,
                        borderRadius: scale(20),
                        borderWidth: 1,
                        borderColor: T.border,
                        padding: scale(20),
                        ...Platform.select({
                            ios: {
                                shadowColor: "#000",
                                shadowOffset: {
                                    width: 0,
                                    height: 4,
                                },
                                shadowOpacity: 0.15,
                                shadowRadius: 12,
                            },
                            android: {
                                elevation: 12,
                            },
                        }),
                    }}
                >
                    <View
                        style={{
                            alignSelf: "center",
                            width: scale(60),
                            height: scale(60),
                            borderRadius: scale(16),
                            backgroundColor: T.surface,
                            borderWidth: 1,
                            borderColor: T.border,
                            alignItems: "center",
                            justifyContent: "center",
                            marginBottom: verticalScale(16),
                        }}
                    >
                        <MaterialCommunityIcons
                            name={icon}
                            size={moderateScale(28)}
                            color={tone.bg}
                        />
                    </View>

                    <Text
                        style={{
                            color: T.onBackground,
                            fontWeight: "800",
                            fontSize: moderateScale(18),
                            textAlign: "center",
                            marginBottom: verticalScale(8),
                        }}
                    >
                        {title}
                    </Text>

                    {!!message && (
                        <Text
                            style={{
                                color: T.muted,
                                textAlign: "center",
                                marginBottom: verticalScale(24),
                                lineHeight: moderateScale(20),
                                fontSize: moderateScale(14),
                            }}
                        >
                            {message}
                        </Text>
                    )}

                    <View
                        style={{
                            flexDirection: "row",
                            gap: scale(12),
                        }}
                    >
                        <TouchableOpacity
                            onPress={onCancel}
                            activeOpacity={0.9}
                            style={{
                                flex: 1,
                                height: verticalScale(48),
                                borderRadius: scale(14),
                                borderWidth: 1,
                                borderColor: T.border,
                                backgroundColor: T.surface,
                                alignItems: "center",
                                justifyContent: "center",
                                flexDirection: "row",
                            }}
                        >
                            <MaterialCommunityIcons
                                name="close"
                                size={moderateScale(18)}
                                color={T.onBackground}
                            />
                            <Text
                                style={{
                                    marginLeft: scale(8),
                                    fontWeight: "700",
                                    fontSize: moderateScale(14),
                                    color: T.onBackground,
                                }}
                            >
                                {cancelLabel}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={onConfirm}
                            activeOpacity={0.9}
                            style={{
                                flex: 1,
                                height: verticalScale(48),
                                borderRadius: scale(14),
                                borderWidth: 1,
                                borderColor: tone.bd,
                                backgroundColor: tone.bg,
                                alignItems: "center",
                                justifyContent: "center",
                                flexDirection: "row",
                            }}
                        >
                            <MaterialCommunityIcons
                                name="check"
                                size={moderateScale(18)}
                                color={tone.fg}
                            />
                            <Text
                                style={{
                                    marginLeft: scale(8),
                                    fontWeight: "700",
                                    fontSize: moderateScale(14),
                                    color: tone.fg,
                                }}
                            >
                                {confirmLabel}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </Animated.View>
            </View>
        </Animated.View>
    );
}

function ListingCard({ listing, T, navigation, setInput, compact = false }) {
    if (!listing) return null;

    return (
        <TouchableOpacity
            style={[
                styles.listingCard,
                {
                    backgroundColor: T.elevated,
                    borderColor: T.border,
                    width: compact ? "100%" : scale(260),
                },
            ]}
            activeOpacity={0.9}
            onPress={() =>
                navigation?.navigate?.("PropertyDetailScreen", {
                    id: listing?.id,
                })
            }
        >
            <View style={styles.listingImageContainer}>
                <Image
                    source={listing?.img ? listing.img : undefined}
                    style={styles.listingImage}
                    resizeMode="cover"
                />
                <LinearGradient
                    colors={["transparent", "rgba(0,0,0,0.6)"]}
                    style={styles.listingImageGradient}
                />

                {listing?.verified && (
                    <View
                        style={[
                            styles.listingVerifiedBadge,
                            { backgroundColor: T.success },
                        ]}
                    >
                        <MaterialCommunityIcons
                            name="shield-check"
                            size={moderateScale(12)}
                            color="#FFFFFF"
                        />
                        <Text style={styles.listingVerifiedText}>
                            Verified
                        </Text>
                    </View>
                )}

                <View style={styles.listingPriceBadge}>
                    <Text style={styles.listingPriceText}>
                        {listing?.price || "—"}
                    </Text>
                </View>
            </View>

            <View style={styles.listingContent}>
                <Text
                    style={[
                        styles.listingTitle,
                        { color: T.onBackground },
                    ]}
                    numberOfLines={1}
                >
                    {listing?.title || "Property"}
                </Text>

                <View style={styles.listingLocation}>
                    <MaterialCommunityIcons
                        name="map-marker-outline"
                        size={moderateScale(12)}
                        color={T.muted}
                    />
                    <Text
                        style={[
                            styles.listingArea,
                            { color: T.muted },
                        ]}
                        numberOfLines={1}
                    >
                        {listing?.area ||
                            "Location not specified"}
                    </Text>
                </View>

                <View style={styles.listingMeta}>
                    {listing?.rating && (
                        <View style={styles.listingRating}>
                            <MaterialCommunityIcons
                                name="star"
                                size={moderateScale(14)}
                                color="#FFD166"
                            />
                            <Text
                                style={[
                                    styles.listingRatingText,
                                    { color: T.onBackground },
                                ]}
                            >
                                {Number(
                                    listing.rating
                                ).toFixed(1)}
                            </Text>
                        </View>
                    )}

                    {listing?.distance && (
                        <View style={styles.listingDistance}>
                            <MaterialCommunityIcons
                                name="map-marker-distance"
                                size={moderateScale(14)}
                                color={T.primary}
                            />
                            <Text
                                style={[
                                    styles.listingDistanceText,
                                    { color: T.onBackground },
                                ]}
                            >
                                {listing.distance}
                            </Text>
                        </View>
                    )}
                </View>
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    header: {
        paddingTop:
            Platform.OS === "ios"
                ? verticalScale(10)
                : verticalScale(20),
        paddingBottom: verticalScale(12),
        borderBottomWidth: 1,
        ...Platform.select({
            ios: {
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 8,
            },
            android: {
                elevation: 6,
            },
        }),
    },
    headerContent: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: scale(16),
    },
    emojiPickerContainer: {
        height: verticalScale(250),
        borderTopWidth: 1,
    },

    backButton: {
        width: scale(40),
        height: scale(40),
        borderRadius: scale(12),
        alignItems: "center",
        justifyContent: "center",
        marginRight: scale(12),
        ...Platform.select({
            ios: {
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 4,
            },
            android: {
                elevation: 2,
            },
        }),
    },
    profileSection: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
    },
    profileImageContainer: {
        position: "relative",
        width: scale(44),
        height: scale(44),
        borderRadius: scale(12),
        borderWidth: 2,
        overflow: "hidden",
    },
    profileImage: {
        width: "100%",
        height: "100%",
    },
    onlineIndicator: {
        position: "absolute",
        bottom: 0,
        right: 0,
        width: scale(12),
        height: scale(12),
        borderRadius: scale(6),
        borderWidth: 2,
        borderColor: "#FFFFFF",
    },
    profileInfo: {
        marginLeft: scale(12),
        flex: 1,
    },
    profileName: {
        fontSize: moderateScale(16),
        fontWeight: "800",
        marginBottom: verticalScale(2),
    },
    profileStatus: {
        fontSize: moderateScale(12),
        fontWeight: "500",
    },
    headerActions: {
        flexDirection: "row",
        gap: scale(8),
    },
    headerAction: {
        width: scale(40),
        height: scale(40),
        borderRadius: scale(12),
        alignItems: "center",
        justifyContent: "center",
        ...Platform.select({
            ios: {
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 4,
            },
            android: {
                elevation: 2,
            },
        }),
    },
    typingIndicator: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: scale(16),
        paddingVertical: verticalScale(8),
        borderBottomWidth: 1,
    },
    typingDots: {
        flexDirection: "row",
        alignItems: "center",
        marginRight: scale(8),
        gap: scale(4),
    },
    typingDot: {
        width: scale(6),
        height: scale(6),
        borderRadius: scale(3),
    },
    typingText: {
        fontSize: moderateScale(12),
        fontWeight: "500",
    },
    messageList: {
        paddingTop: verticalScale(16),
        paddingBottom: verticalScale(20),
        paddingHorizontal: scale(16),
    },
    row: {
        marginVertical: verticalScale(6),
        flexDirection: "row",
        alignItems: "flex-start",
    },
    avatarContainer: {
        marginRight: scale(8),
    },
    avatar: {
        width: scale(32),
        height: scale(32),
        borderRadius: scale(10),
        borderWidth: 2,
        alignItems: "center",
        justifyContent: "center",
        ...Platform.select({
            ios: {
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 4,
            },
            android: {
                elevation: 2,
            },
        }),
    },
    senderName: {
        fontSize: moderateScale(12),
        fontWeight: "700",
        marginBottom: verticalScale(4),
        marginLeft: scale(8),
    },
    messageRow: {
        flexDirection: "row",
    },
    messageWrapper: {
        maxWidth: "80%",
    },
    bubble: {
        borderRadius: scale(18),
        borderWidth: 1,
        paddingHorizontal: scale(14),
        paddingVertical: verticalScale(10),
        maxWidth: "100%",
        ...Platform.select({
            ios: {
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 4,
            },
            android: {
                elevation: 2,
            },
        }),
    },
    imageContainer: {
        position: "relative",
        marginBottom: verticalScale(8),
    },
    image: {
        width: scale(200),
        height: verticalScale(130),
        borderRadius: scale(12),
    },
    imageGradient: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: "30%",
        borderBottomLeftRadius: scale(12),
        borderBottomRightRadius: scale(12),
    },
    metaRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "flex-end",
        marginTop: verticalScale(6),
    },
    separator: {
        alignSelf: "center",
        paddingHorizontal: scale(16),
        paddingVertical: verticalScale(8),
        borderRadius: scale(20),
        borderWidth: 1,
        marginVertical: verticalScale(12),
        ...Platform.select({
            ios: {
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 4,
            },
            android: {
                elevation: 2,
            },
        }),
    },
    queuedListing: {
        marginHorizontal: scale(16),
        marginBottom: verticalScale(12),
        borderRadius: scale(16),
        borderWidth: 1,
        padding: scale(12),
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
    queuedListingHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: verticalScale(12),
    },
    queuedListingTitle: {
        fontSize: moderateScale(14),
        fontWeight: "700",
    },
    scrollButton: {
        width: scale(44),
        height: scale(44),
        borderRadius: scale(22),
        alignItems: "center",
        justifyContent: "center",
        ...Platform.select({
            ios: {
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
            },
            android: {
                elevation: 8,
            },
        }),
    },
    inputContainer: {
        borderTopWidth: 1,
        paddingHorizontal: scale(16),
        paddingVertical: verticalScale(12),
    },
    inputWrapper: {
        flexDirection: "row",
        alignItems: "flex-end",
        gap: scale(8),
    },
    attachmentButton: {
        width: scale(44),
        height: scale(44),
        borderRadius: scale(12),
        alignItems: "center",
        justifyContent: "center",
        ...Platform.select({
            ios: {
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 4,
            },
            android: {
                elevation: 2,
            },
        }),
    },
    textInputContainer: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        borderRadius: scale(16),
        borderWidth: 1,
        paddingHorizontal: scale(12),
        minHeight: scale(44),
        maxHeight: verticalScale(100),
    },
    textInput: {
        flex: 1,
        fontSize: moderateScale(14),
        paddingVertical: verticalScale(10),
        paddingRight: scale(8),
    },
    emojiButton: {
        padding: scale(4),
    },
    sendButton: {
        width: scale(44),
        height: scale(44),
        borderRadius: scale(12),
        alignItems: "center",
        justifyContent: "center",
        ...Platform.select({
            ios: {
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.2,
                shadowRadius: 4,
            },
            android: {
                elevation: 4,
            },
        }),
    },
    listingCard: {
        borderRadius: scale(16),
        borderWidth: 1,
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
    listingImageContainer: {
        height: verticalScale(140),
        position: "relative",
    },
    listingImage: {
        width: "100%",
        height: "100%",
    },
    listingImageGradient: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: "40%",
    },
    listingVerifiedBadge: {
        position: "absolute",
        top: scale(10),
        left: scale(10),
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: scale(8),
        paddingVertical: verticalScale(4),
        borderRadius: scale(12),
        gap: scale(4),
    },
    listingVerifiedText: {
        color: "#FFFFFF",
        fontSize: moderateScale(10),
        fontWeight: "700",
    },
    listingPriceBadge: {
        position: "absolute",
        bottom: scale(10),
        left: scale(10),
        backgroundColor: "rgba(0,0,0,0.8)",
        paddingHorizontal: scale(12),
        paddingVertical: verticalScale(6),
        borderRadius: scale(12),
    },
    listingPriceText: {
        color: "#FFFFFF",
        fontSize: moderateScale(14),
        fontWeight: "800",
    },
    listingContent: {
        padding: scale(12),
    },
    listingTitle: {
        fontSize: moderateScale(16),
        fontWeight: "800",
        marginBottom: verticalScale(4),
    },
    listingLocation: {
        flexDirection: "row",
        alignItems: "center",
        gap: scale(4),
        marginBottom: verticalScale(8),
    },
    listingArea: {
        fontSize: moderateScale(12),
        flex: 1,
    },
    listingMeta: {
        flexDirection: "row",
        alignItems: "center",
        gap: scale(12),
    },
    listingRating: {
        flexDirection: "row",
        alignItems: "center",
        gap: scale(4),
    },
    listingRatingText: {
        fontSize: moderateScale(12),
        fontWeight: "700",
    },
    listingDistance: {
        flexDirection: "row",
        alignItems: "center",
        gap: scale(4),
    },
    listingDistanceText: {
        fontSize: moderateScale(12),
        fontWeight: "700",
    },
    imageTapIndicator: {
        position: 'absolute',
        top: 10,
        right: 10,
        backgroundColor: 'rgba(0,0,0,0.5)',
        borderRadius: scale(15),
        width: scale(30),
        height: scale(30),
        alignItems: 'center',
        justifyContent: 'center',
    },

    galleryFooter: {
        padding: scale(20),
        alignItems: 'center',
        backgroundColor: 'transparent',
    },

    galleryFooterText: {
        fontSize: moderateScale(14),
        fontWeight: '600',
        backgroundColor: 'rgba(0,0,0,0.6)',
        paddingHorizontal: scale(12),
        paddingVertical: verticalScale(6),
        borderRadius: scale(20),
    },
});
