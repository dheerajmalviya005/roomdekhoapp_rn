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
            style={[s.iconBtn, { backgroundColor: C.accent + "AA" }]}
            onPress={() => navigation && navigation.goBack && navigation.goBack()}
          >
            <MaterialCommunityIcons name="arrow-left" size={moderateScale(20)} color={C.onPrimary} />
          </TouchableOpacity>
          <View style={{ flexDirection: "row" }}>
            <TouchableOpacity style={[s.iconBtn, { backgroundColor: C.accent + "AA", marginRight: scale(8) }]} >
              <MaterialCommunityIcons name="share-variant" size={moderateScale(20)} color={C.onPrimary} />
            </TouchableOpacity>
            <TouchableOpacity style={[s.iconBtn, { backgroundColor: C.accent + "AA" }]}>
              <MaterialCommunityIcons name="heart-outline" size={moderateScale(20)} color={C.onPrimary} />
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
          <View style={{ paddingHorizontal: scale(16), paddingTop: verticalScale(14) }}>
            <Text
              style={{ fontSize: moderateScale(18), fontWeight: "800", color: C.onBackground }}
              numberOfLines={2}
            >
              City View Residency, Near ABC University
            </Text>

            <View style={{ flexDirection: "row", alignItems: "center", marginTop: verticalScale(6) }}>
              <MaterialCommunityIcons name="map-marker" size={moderateScale(16)} color={C.muted} />
              <Text style={{ color: C.muted, marginLeft: scale(4), fontSize: moderateScale(12) }}>
                0.8 km from campus • Downtown
              </Text>
            </View>

            <View style={{ flexDirection: "row", alignItems: "center", marginTop: verticalScale(8) }}>
              <MaterialCommunityIcons name="star" size={moderateScale(16)} color="#FFD166" />
              <Text style={{ color: C.onBackground, marginLeft: scale(4), fontWeight: "800" }}>4.6</Text>
              <Text style={{ color: C.muted, marginLeft: scale(8) }}>(128 reviews)</Text>
            </View>

            <View style={{ flexDirection: "row", alignItems: "center", marginTop: verticalScale(10) }}>
              <Text style={{ color: C.onBackground, fontWeight: "800", fontSize: moderateScale(16) }}>
                ₹11,500/mo
              </Text>
              <Text style={{ color: C.muted, marginLeft: scale(8) }}>bills included</Text>
            </View>
          </View>

          <View style={[s.quickRow, { borderTopColor: C.border, borderBottomColor: C.border }]}>
            <TouchableOpacity style={s.quickBtn}>
              <MaterialCommunityIcons name="phone" size={moderateScale(25)} color={C.accent} />
              <Text style={[s.quickTxt, { color: C.onBackground }]}>Call</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.quickBtn} onPress={() => navigation.navigate("DetailChatScreen")}>
              <MaterialCommunityIcons name="chat-processing" size={moderateScale(25)} color={C.accent} />
              <Text style={[s.quickTxt, { color: C.onBackground }]}>Chat</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.quickBtn} onPress={() => setVisitOpen(true)}>
              <MaterialCommunityIcons name="calendar" size={moderateScale(25)} color={C.accent} />
              <Text style={[s.quickTxt, { color: C.onBackground }]}>Schedule visit</Text>
            </TouchableOpacity>

          </View>

          <Amenities C={C} />
          <View style={{ padding: scale(16) }}>
            <TouchableOpacity style={[s.primaryBtn, { backgroundColor: C.primary }]}>
              <Text style={[s.primaryTxt, { color: C.onPrimary }]}>Book now</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </Animated.ScrollView>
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
  const items = ["Wi-Fi", "Laundry", "Gym", "CCTV", "Study Room", "Cafeteria", "AC", "Parking"];
  return (
    <View style={{ paddingHorizontal: scale(16), paddingVertical: verticalScale(16) }}>
      <Text style={{ color: C.onBackground, fontWeight: "800", fontSize: moderateScale(14) }}>
        Amenities
      </Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: verticalScale(8) }}>
        {items.map((x) => (
          <View
            key={x}
            style={{
              paddingHorizontal: scale(10),
              paddingVertical: verticalScale(6),
              borderRadius: scale(16),
              backgroundColor: C.surface,
              borderWidth: 1,
              borderColor: C.border,
              marginRight: scale(8),
              marginBottom: verticalScale(8),
            }}
          >
            <Text style={{ color: C.onBackground, fontWeight: "700", fontSize: moderateScale(12) }}>
              {x}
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
        Animated.timing(fade, { toValue: 1, duration: 180, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, friction: 7 }),
      ]).start();
    } else {
      fade.setValue(0);
      scaleAnim.setValue(0.95);
    }
  }, [open]);

  if (!open) return null;

  const canSubmit =
    fullName.trim().length >= 2 &&
    phone.trim().length >= 8 &&
    date && time && !loading;

  const startOfToday = () => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  };

  const isSameDay = (a, b) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();




  const onDateChange = (event, selectedDate) => {
    if (Platform.OS === "android") {
      const { type } = event || {};
      if (type === "dismissed") {
        setShowDatePicker(false);
        return;
      }
      if (type === "set" && selectedDate) {
        const min = startOfToday();
        const chosen = new Date(selectedDate);
        if (chosen < min) {
          setDate(min);
        } else {
          setDate(chosen);
        }
        setShowDatePicker(false);
      }
    } else {
      if (selectedDate) {
        const min = startOfToday();
        const chosen = new Date(selectedDate);
        setDate(chosen < min ? min : chosen);
      }
    }
  };

  const onTimeChange = (event, selectedTime) => {
    if (Platform.OS === "android") {
      const { type } = event || {};
      if (type === "dismissed") {
        setShowTimePicker(false);
        return;
      }
      if (type === "set" && selectedTime) {
        let t = new Date(selectedTime);
        if (isSameDay(date, new Date())) {
          const now = new Date();
          now.setMinutes(now.getMinutes() + 15);
          if (t < now) t = now;
        }
        setTime(t);
        setShowTimePicker(false);
      }
    } else {
      if (selectedTime) {
        let t = new Date(selectedTime);
        if (isSameDay(date, new Date())) {
          const now = new Date();
          now.setMinutes(now.getMinutes() + 15);
          if (t < now) t = now;
        }
        setTime(t);
      }
    }
  };
  return (
    <Animated.View style={{ ...StyleSheet.absoluteFillObject, zIndex: 200, opacity: fade }}>
      <TouchableOpacity
        activeOpacity={1}
        onPress={onClose}
        style={{ ...StyleSheet.absoluteFillObject, backgroundColor: C.onBackground + "66" }}
      />


      <View style={{
        ...StyleSheet.absoluteFillObject,
        alignItems: "center",
        justifyContent: "center",
        padding: scale(16)
      }}>
        <Animated.View
          style={{
            width: "100%",
            maxWidth: 520,
            transform: [{ scale: scaleAnim }],
            backgroundColor: C.elevated,
            borderRadius: scale(16),
            borderColor: C.border,
            overflow: "hidden",
            elevation: 20,
          }}
        >

          <View style={{ padding: scale(14), borderBottomWidth: 1, borderColor: C.border, flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: C.accent, }}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <View style={{ width: scale(36), height: scale(36), borderRadius: scale(10), backgroundColor: C.surface, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: C.border, marginRight: scale(10) }}>
                <MaterialCommunityIcons name="calendar-clock" size={moderateScale(18)} color={C.accent} />
              </View>
              <Text style={{ color: C.onPrimary, fontWeight: "800", fontSize: moderateScale(16) }}>
                Schedule a visit
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={{ padding: scale(6) }}>
              <MaterialCommunityIcons name="close" size={moderateScale(18)} color={C.onPrimary} />
            </TouchableOpacity>
          </View>

          <View style={{ padding: scale(14) }}>
            <View style={{ marginBottom: verticalScale(10) }}>
              <Text style={{ color: C.muted, fontWeight: "800", fontSize: moderateScale(11), marginBottom: verticalScale(6) }}>
                FULL NAME
              </Text>
              <View style={{ borderWidth: 1, borderColor: C.border, backgroundColor: C.surface, borderRadius: scale(12), paddingHorizontal: scale(12), height: verticalScale(44), justifyContent: "center" }}>
                <TextInput
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder="John Doe"
                  placeholderTextColor={C.muted}
                  style={{ color: C.onBackground, fontWeight: "700" }}
                />
              </View>
            </View>

            <View style={{ marginBottom: verticalScale(10) }}>
              <Text style={{ color: C.muted, fontWeight: "800", fontSize: moderateScale(11), marginBottom: verticalScale(6) }}>
                PHONE
              </Text>
              <View style={{ borderWidth: 1, borderColor: C.border, backgroundColor: C.surface, borderRadius: scale(12), paddingHorizontal: scale(12), height: verticalScale(44), justifyContent: "center" }}>
                <TextInput
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                  placeholder="98765 43210"
                  placeholderTextColor={C.muted}
                  style={{ color: C.onBackground, fontWeight: "700" }}
                />
              </View>
            </View>

            <View style={{ marginBottom: verticalScale(10) }}>
              <Text style={{ color: C.muted, fontWeight: "800", fontSize: moderateScale(11), marginBottom: verticalScale(6) }}>
                DATE
              </Text>
              <TouchableOpacity
                onPress={() => setShowDatePicker(v => !v)}
                activeOpacity={0.9}
                style={{ borderWidth: 1, borderColor: C.border, backgroundColor: C.surface, borderRadius: scale(12), paddingHorizontal: scale(12), height: verticalScale(44), flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}
              >
                <Text style={{ color: C.onBackground, fontWeight: "800" }}>
                  {date.toDateString()}
                </Text>
                <MaterialCommunityIcons name="calendar" size={moderateScale(18)} color={C.accent} />
              </TouchableOpacity>

              {showDatePicker && (
                <View style={{ marginTop: verticalScale(8), borderWidth: 1, borderColor: C.border, borderRadius: scale(12), overflow: "hidden", backgroundColor: C.surface }}>
                  <DateTimePicker
                    value={date}
                    mode="date"
                    display={Platform.OS === "ios" ? "inline" : "default"}
                    onChange={onDateChange}
                    minimumDate={startOfToday()}
                  />
                </View>
              )}

            </View>

            <View style={{ marginBottom: verticalScale(10) }}>
              <Text style={{ color: C.muted, fontWeight: "800", fontSize: moderateScale(11), marginBottom: verticalScale(6) }}>
                TIME
              </Text>
              <TouchableOpacity
                onPress={() => setShowTimePicker(v => !v)}
                activeOpacity={0.9}
                style={{ borderWidth: 1, borderColor: C.border, backgroundColor: C.surface, borderRadius: scale(12), paddingHorizontal: scale(12), height: verticalScale(44), flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}
              >
                <Text style={{ color: C.onBackground, fontWeight: "800" }}>
                  {time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </Text>
                <MaterialCommunityIcons name="clock-outline" size={moderateScale(18)} color={C.accent} />
              </TouchableOpacity>

              {showTimePicker && (
                <View style={{ marginTop: verticalScale(8), borderWidth: 1, borderColor: C.border, borderRadius: scale(12), overflow: "hidden", backgroundColor: C.surface }}>
                  <DateTimePicker
                    value={time}
                    mode="time"
                    display={Platform.OS === "ios" ? "spinner" : "default"}
                    onChange={onTimeChange}

                  />
                </View>
              )}

            </View>

            <View style={{ marginBottom: verticalScale(4) }}>
              <Text style={{ color: C.muted, fontWeight: "800", fontSize: moderateScale(11), marginBottom: verticalScale(6) }}>
                NOTES (optional)
              </Text>
              <View style={{ borderWidth: 1, borderColor: C.border, backgroundColor: C.surface, borderRadius: scale(12), paddingHorizontal: scale(12), paddingVertical: verticalScale(8) }}>
                <TextInput
                  value={notes}
                  onChangeText={setNotes}
                  placeholder="Any special instructions..."
                  placeholderTextColor={C.muted}
                  multiline
                  style={{ color: C.onBackground, fontWeight: "700", minHeight: verticalScale(70) }}
                />
              </View>
            </View>
          </View>

          <View style={{ padding: scale(14), flexDirection: "row", gap: scale(10) }}>
            <TouchableOpacity
              onPress={onClose}
              disabled={loading}
              style={{
                flex: 1, height: verticalScale(44),
                borderRadius: scale(12), borderWidth: 1, borderColor: C.border,
                backgroundColor: C.surface, alignItems: "center", justifyContent: "center", flexDirection: "row"
              }}
              activeOpacity={0.9}
            >
              <MaterialCommunityIcons name="close" size={moderateScale(16)} color={C.onBackground} />
              <Text style={{ marginLeft: scale(6), fontWeight: "800", color: C.onBackground }}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => onSubmit({ fullName, phone, date, time, notes })}
              style={{
                flex: 1, height: verticalScale(44),
                borderRadius: scale(12), borderWidth: 1, borderColor: C.accent,
                backgroundColor: C.accent,
                alignItems: "center", justifyContent: "center", flexDirection: "row"
              }}
              activeOpacity={0.9}
            >
              <MaterialCommunityIcons name="check" size={moderateScale(16)} color={C.onPrimary} />
              <Text style={{ marginLeft: scale(6), fontWeight: "800", color: C.onPrimary }}>
                {loading ? "Submitting..." : "Submit"}
              </Text>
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
    marginTop: 40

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
    top: verticalScale(8),
    left: scale(16),
    right: scale(16),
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
    zIndex: 20,
    elevation: 20,
  },

  tabsBar: {
    position: "absolute",
    top: 0,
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
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    zIndex: 3,

  },

  quickRow: {
    marginTop: verticalScale(14),
    borderTopWidth: 1,
    borderBottomWidth: 1,
    paddingVertical: verticalScale(10),
    paddingHorizontal: scale(16),
    flexDirection: "row",
    justifyContent: "space-between",
  },
  quickBtn: {
    alignItems: "center",
    justifyContent: "center",
  },
  quickTxt: {
    marginTop: verticalScale(6),
    fontSize: moderateScale(12),
    fontWeight: "700",
  },

  primaryBtn: {
    height: verticalScale(48),
    borderRadius: scale(12),
    alignItems: "center",
    justifyContent: "center",
  },
  primaryTxt: {
    fontSize: moderateScale(14),
    fontWeight: "800",
  },
});
