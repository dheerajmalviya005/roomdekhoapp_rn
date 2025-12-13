import React, { useRef } from "react";
import {
  SafeAreaView,
  View,
  Text,
  Animated,
  ScrollView,
  Image,
  Dimensions,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  StatusBar,
  TextInput,
} from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import LinearGradient from "react-native-linear-gradient";
import { useTheme } from "../../../Constant/theme";
import Frame from "../../../Assets/Images/images.jpg";
import Frame1 from "../../../Assets/Images/edcd54ac11b2e048896b26d337f752ac.jpg";
import DateTimePicker from '@react-native-community/datetimepicker';

const { height: SCREEN_H, width: SCREEN_W } = Dimensions.get("window");

const HEADER_PCT = 0.45;
const HEADER_H = SCREEN_H * HEADER_PCT;

const CARD_START_PCT = 0.42;
const CARD_START_Y = SCREEN_H * CARD_START_PCT;
const IMAGES = [Frame, Frame1, Frame];

const PAGE_W = SCREEN_W;
const TABS = Array.from({ length: 10 }, (_, i) => ({
  id: `tab-${i + 1}`,
  label:
    [
      "Overview",
      "Rooms",
      "Amenities",
      "Policies",
      "Map",
      "Nearby",
      "Reviews",
      "Photos",
      "Host",
      "FAQ",
    ][i] || `Tab ${i + 1}`,
}));

export default function PropertyDetailScreen({ navigation }) {
  const { theme: C, themeName } = useTheme();
  const scrollY = useRef(new Animated.Value(0)).current;
  const src = Image.resolveAssetSource(Frame);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const flatRef = useRef(null);
  const xAnim = useRef(new Animated.Value(0)).current;


  const [visitOpen, setVisitOpen] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);

  const onSubmitVisit = async (payload) => {
    try {
      setSubmitting(true);
      // navigation.navigate("DetailChatScreen", {
      //   listing: { id: "p1", title: "City View Residency", price: "₹11,500/mo" },
      //   draft: `I'd like to visit on ${payload.date.toDateString()} at ${payload.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}. My name is ${payload.fullName}, phone ${payload.phone}.`,
      // });
    } finally {
      setSubmitting(false);
      setVisitOpen(false);
    }
  };

  const IMG_AR = src ? src.width / src.height : 56 / 19;
  const headerH = scrollY.interpolate({
    inputRange: [0, HEADER_H],
    outputRange: [HEADER_H, 0],
    extrapolate: "clamp",
  });
  const headerOpacity = scrollY.interpolate({
    inputRange: [0, HEADER_H * 0.6, HEADER_H],
    outputRange: [1, 0.1, 0],
    extrapolate: "clamp",
  });

  const cardMarginTop = scrollY.interpolate({
    inputRange: [0, HEADER_H],
    outputRange: [CARD_START_Y, 0],
    extrapolate: "clamp",
  });
  const cardRadius = scrollY.interpolate({
    inputRange: [0, HEADER_H * 0.6, HEADER_H],
    outputRange: [35, 12, 0],
    extrapolate: "clamp",
  });

  const tabsOpacity = scrollY.interpolate({
    inputRange: [HEADER_H * 0.55, HEADER_H * 0.8],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });
  const tabsTranslateY = scrollY.interpolate({
    inputRange: [0, HEADER_H],
    outputRange: [-20, 0],
    extrapolate: "clamp",
  });


  React.useEffect(() => {
    const id = setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % IMAGES.length;
        flatRef.current?.scrollToOffset({
          offset: next * PAGE_W,
          animated: true,
        });
        return next;
      });
    }, 3000);

    return () => clearInterval(id);
  }, []);

  const [dotsVersion, setDotsVersion] = React.useState(0);

  const renderTab = ({ item }) => (
    <TouchableOpacity
      style={[s.chip, { backgroundColor: C.surface, borderColor: C.border }]}
      onPress={() => { }}
    >
      <Text style={[s.chipTxt, { color: C.onBackground }]}>{item.label}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.background }}>
      <StatusBar
        barStyle={themeName === "dark" ? "light-content" : "dark-content"}
        backgroundColor={C.background}
      />

      <Animated.View style={[s.headerWrap, { height: headerH, opacity: headerOpacity }]}>
        <View style={{ width: "100%", height: "100%" }}>
          <FlatList
            ref={flatRef}
            data={IMAGES}
            keyExtractor={(_, i) => `hdr-${i}`}
            horizontal
            pagingEnabled
            snapToInterval={PAGE_W}
            snapToAlignment="center"
            decelerationRate="fast"
            showsHorizontalScrollIndicator={false}
            style={{ height: "100%" }}
            scrollEventThrottle={16}
            bounces={false}
            onScroll={Animated.event(
              [{ nativeEvent: { contentOffset: { x: xAnim } } }],
              {
                useNativeDriver: false,
                listener: (e) => {
                  const x = e.nativeEvent.contentOffset.x;
                  setActiveIndex(Math.round(x / PAGE_W));
                },
              }
            )}
            renderItem={({ item }) => (
              <View style={{ width: PAGE_W, height: "100%" }}>
                <Image source={item} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
                <LinearGradient
                  colors={["rgba(0,0,0,0.4)", "transparent", "transparent", "rgba(0,0,0,0.6)"]}
                  style={StyleSheet.absoluteFillObject}
                />
              </View>
            )}
          />


          <View style={s.dotsWrap} pointerEvents="none">
            {IMAGES.map((_, i) => (
              <View key={`dot-${i}`} style={[s.dot, i === activeIndex && s.dotActive]} />
            ))}
          </View>
        </View>

        <View style={s.headerTopBar}>
          <TouchableOpacity
            style={[s.iconBtn, { backgroundColor: "rgba(0,0,0,0.3)" }]}
            onPress={() => navigation && navigation.goBack && navigation.goBack()}
          >
            <MaterialCommunityIcons name="arrow-left" size={moderateScale(22)} color="#FFF" />
          </TouchableOpacity>
          <View style={{ flexDirection: "row" }}>
            <TouchableOpacity style={[s.iconBtn, { backgroundColor: "rgba(0,0,0,0.3)", marginRight: scale(8) }]} >
              <MaterialCommunityIcons name="share-variant" size={moderateScale(22)} color="#FFF" />
            </TouchableOpacity>
            <TouchableOpacity style={[s.iconBtn, { backgroundColor: "rgba(0,0,0,0.3)" }]}>
              <MaterialCommunityIcons name="heart-outline" size={moderateScale(22)} color="#FFF" />
            </TouchableOpacity>
          </View>
        </View>
      </Animated.View>

      <Animated.View
        style={[
          s.tabsBar,
          {
            backgroundColor: C.background,
            borderBottomColor: C.border,
            opacity: tabsOpacity,
            transform: [{ translateY: tabsTranslateY }],
          },
        ]}
        pointerEvents="box-none"
      >
        <FlatList
          data={TABS}
          keyExtractor={(t) => t.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: scale(16),
            paddingVertical: verticalScale(8),
          }}
          renderItem={renderTab}
        />
      </Animated.View>

      <Animated.ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: verticalScale(40) }}
        scrollEventThrottle={16}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
      >
        <Animated.View
          style={[
            s.cardContainer,
            {
              marginTop: cardMarginTop,
              backgroundColor: C.elevated,
              borderColor: C.border,
              borderTopLeftRadius: cardRadius,
              borderTopRightRadius: cardRadius,
            },
          ]}
        >
          <View style={{ paddingHorizontal: scale(20), paddingTop: verticalScale(20) }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
              <View style={{ flex: 1, marginRight: scale(10) }}>
                <Text
                  style={{ fontSize: moderateScale(22), fontWeight: "800", color: C.onBackground, lineHeight: moderateScale(28) }}
                  numberOfLines={2}
                >
                  City View Residency
                </Text>
                <Text style={{ fontSize: moderateScale(14), color: C.muted, marginTop: verticalScale(4) }}>
                  Near ABC University
                </Text>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <View style={{ flexDirection: "row", alignItems: "center", backgroundColor: "#FFD166", paddingHorizontal: scale(8), paddingVertical: verticalScale(4), borderRadius: scale(8) }}>
                  <MaterialCommunityIcons name="star" size={moderateScale(14)} color="#000" />
                  <Text style={{ color: "#000", marginLeft: scale(4), fontWeight: "800", fontSize: moderateScale(12) }}>4.6</Text>
                </View>
                <Text style={{ color: C.muted, fontSize: moderateScale(10), marginTop: verticalScale(2) }}>(128 reviews)</Text>
              </View>
            </View>

            <View style={{ flexDirection: "row", alignItems: "center", marginTop: verticalScale(12) }}>
              <View style={{ width: scale(32), height: scale(32), borderRadius: scale(16), backgroundColor: C.surface, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: C.border }}>
                <MaterialCommunityIcons name="map-marker" size={moderateScale(18)} color={C.accent} />
              </View>
              <View style={{ marginLeft: scale(10) }}>
                <Text style={{ color: C.onBackground, fontSize: moderateScale(13), fontWeight: "600" }}>
                  Downtown, Sector 4
                </Text>
                <Text style={{ color: C.muted, fontSize: moderateScale(11) }}>
                  0.8 km from campus
                </Text>
              </View>
            </View>

            <View style={{ height: 1, backgroundColor: C.border, marginVertical: verticalScale(16) }} />

            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <View>
                <Text style={{ color: C.muted, fontSize: moderateScale(12), fontWeight: "600", textTransform: "uppercase" }}>Monthly Rent</Text>
                <View style={{ flexDirection: "row", alignItems: "baseline" }}>
                  <Text style={{ color: C.primary, fontWeight: "900", fontSize: moderateScale(24) }}>
                    ₹11,500
                  </Text>
                  <Text style={{ color: C.muted, marginLeft: scale(4), fontSize: moderateScale(14) }}>/mo</Text>
                </View>
              </View>
              <View style={{ backgroundColor: C.surface, paddingHorizontal: scale(10), paddingVertical: verticalScale(6), borderRadius: scale(8), borderWidth: 1, borderColor: C.border }}>
                <Text style={{ color: C.onBackground, fontSize: moderateScale(11), fontWeight: "700" }}>Bills Included</Text>
              </View>
            </View>
          </View>

          <View style={{ paddingHorizontal: scale(10), marginTop: verticalScale(10) }}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: scale(12), paddingVertical: verticalScale(10) }}>
              <TouchableOpacity style={[s.actionCard, { backgroundColor: C.surface, borderColor: C.border }]} onPress={() => setVisitOpen(true)}>
                <View style={[s.actionIcon, { backgroundColor: C.accent + "15" }]}>
                  <MaterialCommunityIcons name="calendar-clock" size={moderateScale(24)} color={C.accent} />
                </View>
                <Text style={[s.actionTxt, { color: C.onBackground }]}>Schedule Visit</Text>
              </TouchableOpacity>

              <TouchableOpacity style={[s.actionCard, { backgroundColor: C.surface, borderColor: C.border }]} onPress={() => navigation.navigate("DetailChatScreen")}>
                <View style={[s.actionIcon, { backgroundColor: "#4CAF5015" }]}>
                  <MaterialCommunityIcons name="chat-processing" size={moderateScale(24)} color="#4CAF50" />
                </View>
                <Text style={[s.actionTxt, { color: C.onBackground }]}>Chat</Text>
              </TouchableOpacity>

              <TouchableOpacity style={[s.actionCard, { backgroundColor: C.surface, borderColor: C.border }]}>
                <View style={[s.actionIcon, { backgroundColor: "#2196F315" }]}>
                  <MaterialCommunityIcons name="phone" size={moderateScale(24)} color="#2196F3" />
                </View>
                <Text style={[s.actionTxt, { color: C.onBackground }]}>Call Host</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>

          <Amenities C={C} />
          <View style={{ height: verticalScale(100) }} />
        </Animated.View>
      </Animated.ScrollView>

      <View style={[s.bottomBar, { backgroundColor: C.surface, borderTopColor: C.border }]}>
        <View>
          <Text style={{ color: C.muted, fontSize: moderateScale(12), fontWeight: "600" }}>Total Price</Text>
          <Text style={{ color: C.onBackground, fontSize: moderateScale(20), fontWeight: "800" }}>₹11,500<Text style={{ fontSize: moderateScale(14), color: C.muted }}>/mo</Text></Text>
        </View>
        <TouchableOpacity style={[s.bookBtn, { backgroundColor: C.primary }]}>
          <Text style={[s.bookBtnTxt, { color: C.onPrimary }]}>Book Now</Text>
        </TouchableOpacity>
      </View>
      <ScheduleVisitModal
        open={visitOpen}
        onClose={() => setVisitOpen(false)}
        onSubmit={onSubmitVisit}
        C={C}
        loading={submitting}
      />

    </SafeAreaView>
  );
}


function Amenities({ C }) {
  const items = [
    { name: "Wi-Fi", icon: "wifi" },
    { name: "Laundry", icon: "washing-machine" },
    { name: "Gym", icon: "dumbbell" },
    { name: "CCTV", icon: "cctv" },
    { name: "Study Room", icon: "book-open-variant" },
    { name: "Cafeteria", icon: "coffee" },
    { name: "AC", icon: "air-conditioner" },
    { name: "Parking", icon: "car" }
  ];
  return (
    <View style={{ paddingHorizontal: scale(20), paddingVertical: verticalScale(10) }}>
      <Text style={{ color: C.onBackground, fontWeight: "800", fontSize: moderateScale(18), marginBottom: verticalScale(12) }}>
        Amenities
      </Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: scale(10) }}>
        {items.map((x) => (
          <View
            key={x.name}
            style={{
              paddingHorizontal: scale(12),
              paddingVertical: verticalScale(8),
              borderRadius: scale(12),
              backgroundColor: C.surface,
              borderWidth: 1,
              borderColor: C.border,
              flexDirection: "row",
              alignItems: "center"
            }}
          >
            <MaterialCommunityIcons name={x.icon} size={moderateScale(16)} color={C.accent} style={{ marginRight: scale(6) }} />
            <Text style={{ color: C.onBackground, fontWeight: "600", fontSize: moderateScale(12) }}>
              {x.name}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
function ScheduleVisitModal({ open, onClose, onSubmit, C, loading }) {
  const fade = React.useRef(new Animated.Value(0)).current;
  const scaleAnim = React.useRef(new Animated.Value(0.95)).current;

  const [fullName, setFullName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [date, setDate] = React.useState(new Date());
  const [time, setTime] = React.useState(() => {
    const t = new Date(); t.setHours(11, 0, 0, 0); return t;
  });
  const [notes, setNotes] = React.useState("");
  const [showDatePicker, setShowDatePicker] = React.useState(false);
  const [showTimePicker, setShowTimePicker] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      Animated.parallel([
        Animated.timing(fade, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, friction: 8, tension: 40 }),
      ]).start();
    } else {
      fade.setValue(0);
      scaleAnim.setValue(0.95);
    }
  }, [open]);

  if (!open) return null;

  const startOfToday = () => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  };

  const onDateChange = (event, selectedDate) => {
    if (Platform.OS === "android") setShowDatePicker(false);
    if (selectedDate) {
      const min = startOfToday();
      const chosen = new Date(selectedDate);
      setDate(chosen < min ? min : chosen);
    }
  };

  const onTimeChange = (event, selectedTime) => {
    if (Platform.OS === "android") setShowTimePicker(false);
    if (selectedTime) {
      setTime(new Date(selectedTime));
    }
  };

  return (
    <Animated.View style={{ ...StyleSheet.absoluteFillObject, zIndex: 200, opacity: fade }}>
      <TouchableOpacity
        activeOpacity={1}
        onPress={onClose}
        style={{ ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.6)" }}
      >
        <LinearGradient
          colors={["rgba(0,0,0,0.6)", "rgba(0,0,0,0.8)"]}
          style={StyleSheet.absoluteFillObject}
        />
      </TouchableOpacity>


      <View style={{
        ...StyleSheet.absoluteFillObject,
        alignItems: "center",
        justifyContent: "center",
        padding: scale(20)
      }}>
        <Animated.View
          style={{
            width: "100%",
            maxWidth: 400,
            transform: [{ scale: scaleAnim }],
            backgroundColor: C.elevated,
            borderRadius: scale(24),
            borderWidth: 1,
            borderColor: C.border,
            overflow: "hidden",
            elevation: 24,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 10 },
            shadowOpacity: 0.3,
            shadowRadius: 20,
          }}
        >

          <View style={{ padding: scale(20), borderBottomWidth: 1, borderColor: C.border, flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: C.surface }}>
            <View>
              <Text style={{ color: C.onBackground, fontWeight: "800", fontSize: moderateScale(18) }}>
                Schedule a Visit
              </Text>
              <Text style={{ color: C.muted, fontSize: moderateScale(12), marginTop: verticalScale(2) }}>
                See the property in person
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={{ padding: scale(8), backgroundColor: C.background, borderRadius: scale(12) }}>
              <MaterialCommunityIcons name="close" size={moderateScale(20)} color={C.onBackground} />
            </TouchableOpacity>
          </View>

          <View style={{ padding: scale(20) }}>
            <View style={{ gap: verticalScale(16) }}>
              <View>
                <Text style={{ color: C.onBackground, fontWeight: "700", fontSize: moderateScale(12), marginBottom: verticalScale(6), marginLeft: scale(4) }}>Full Name</Text>
                <TextInput
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder="e.g. John Doe"
                  placeholderTextColor={C.muted}
                  style={{
                    backgroundColor: C.background,
                    borderRadius: scale(12),
                    paddingHorizontal: scale(16),
                    height: verticalScale(48),
                    color: C.onBackground,
                    fontWeight: "600",
                    borderWidth: 1,
                    borderColor: C.border
                  }}
                />
              </View>

              <View>
                <Text style={{ color: C.onBackground, fontWeight: "700", fontSize: moderateScale(12), marginBottom: verticalScale(6), marginLeft: scale(4) }}>Phone Number</Text>
                <TextInput
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                  placeholder="e.g. 98765 43210"
                  placeholderTextColor={C.muted}
                  style={{
                    backgroundColor: C.background,
                    borderRadius: scale(12),
                    paddingHorizontal: scale(16),
                    height: verticalScale(48),
                    color: C.onBackground,
                    fontWeight: "600",
                    borderWidth: 1,
                    borderColor: C.border
                  }}
                />
              </View>

              <View style={{ flexDirection: "row", gap: scale(12) }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: C.onBackground, fontWeight: "700", fontSize: moderateScale(12), marginBottom: verticalScale(6), marginLeft: scale(4) }}>Date</Text>
                  <TouchableOpacity
                    onPress={() => setShowDatePicker(true)}
                    style={{
                      backgroundColor: C.background,
                      borderRadius: scale(12),
                      paddingHorizontal: scale(16),
                      height: verticalScale(48),
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      borderWidth: 1,
                      borderColor: C.border
                    }}
                  >
                    <Text style={{ color: C.onBackground, fontWeight: "600" }}>{date.toLocaleDateString()}</Text>
                    <MaterialCommunityIcons name="calendar" size={moderateScale(18)} color={C.accent} />
                  </TouchableOpacity>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: C.onBackground, fontWeight: "700", fontSize: moderateScale(12), marginBottom: verticalScale(6), marginLeft: scale(4) }}>Time</Text>
                  <TouchableOpacity
                    onPress={() => setShowTimePicker(true)}
                    style={{
                      backgroundColor: C.background,
                      borderRadius: scale(12),
                      paddingHorizontal: scale(16),
                      height: verticalScale(48),
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      borderWidth: 1,
                      borderColor: C.border
                    }}
                  >
                    <Text style={{ color: C.onBackground, fontWeight: "600" }}>{time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
                    <MaterialCommunityIcons name="clock-outline" size={moderateScale(18)} color={C.accent} />
                  </TouchableOpacity>
                </View>
              </View>

              {showDatePicker && (
                <DateTimePicker
                  value={date}
                  mode="date"
                  display="default"
                  onChange={onDateChange}
                  minimumDate={startOfToday()}
                />
              )}
              {showTimePicker && (
                <DateTimePicker
                  value={time}
                  mode="time"
                  display="default"
                  onChange={onTimeChange}
                />
              )}
            </View>
          </View>

          <View style={{ padding: scale(20), paddingTop: 0 }}>
            <TouchableOpacity
              onPress={() => onSubmit({ fullName, phone, date, time })}
              disabled={loading}
              style={{
                height: verticalScale(52),
                borderRadius: scale(14),
                backgroundColor: C.primary,
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "row",
                elevation: 4,
                shadowColor: C.primary,
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
              }}
            >
              {loading ? (
                <Text style={{ color: C.onPrimary, fontWeight: "800" }}>Processing...</Text>
              ) : (
                <>
                  <Text style={{ color: C.onPrimary, fontWeight: "800", fontSize: moderateScale(16), marginRight: scale(8) }}>Confirm Schedule</Text>
                  <MaterialCommunityIcons name="arrow-right" size={moderateScale(20)} color={C.onPrimary} />
                </>
              )}
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  headerWrap: {
    position: "absolute",
    top: 0, left: 0, right: 0,
    overflow: "hidden",
    alignItems: "stretch",
    justifyContent: "flex-start",
    marginTop: 0 // Removed margin to let it sit behind status bar if needed, or keep as is. Let's keep 0 for full bleed.
  },
  headerImg: {
    width: "100%",
    height: "100%",
  },

  dotsWrap: {
    position: "absolute",
    bottom: verticalScale(30),
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: scale(6),
  },
  dot: {
    width: scale(6),
    height: scale(6),
    borderRadius: scale(3),
    backgroundColor: "rgba(255,255,255,0.45)",
  },
  dotActive: {
    width: scale(16),
    height: scale(6),
    borderRadius: scale(3),
    backgroundColor: "rgba(255,255,255,0.95)",
  },
  headerTopBar: {
    position: "absolute",
    top: verticalScale(40), // Adjusted for status bar
    left: scale(16),
    right: scale(16),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  iconBtn: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    alignItems: "center",
    justifyContent: "center",
    zIndex: 20,
    // elevation: 5, // Removed elevation for cleaner look with glassmorphism bg
  },

  tabsBar: {
    position: "absolute",
    top: verticalScale(80), // Adjusted based on header
    left: 0,
    right: 0,
    borderBottomWidth: 1,
    zIndex: 2,
  },
  chip: {
    borderWidth: 1,
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(8),
    borderRadius: scale(20),
    marginRight: scale(8),
  },
  chipTxt: {
    fontSize: moderateScale(12),
    fontWeight: "800",
  },

  cardContainer: {
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    zIndex: 3,
    paddingBottom: verticalScale(20),
    minHeight: SCREEN_H * 0.6, // Ensure it covers enough space
  },

  actionCard: {
    width: scale(100),
    height: verticalScale(90),
    borderRadius: scale(16),
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: scale(8),
  },
  actionIcon: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    alignItems: "center",
    justifyContent: "center",
    marginBottom: verticalScale(8),
  },
  actionTxt: {
    fontSize: moderateScale(11),
    fontWeight: "700",
    textAlign: "center",
  },

  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: scale(20),
    paddingVertical: verticalScale(16),
    borderTopWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: verticalScale(20), // Extra padding for home indicator
  },
  bookBtn: {
    paddingHorizontal: scale(32),
    height: verticalScale(48),
    borderRadius: scale(14),
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  bookBtnTxt: {
    fontSize: moderateScale(16),
    fontWeight: "800",
  },
});
