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
} from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { useTheme } from "../../../Constant/theme";
import Frame from "../../../Assets/Images/images.jpg";
import Frame1 from "../../../Assets/Images/edcd54ac11b2e048896b26d337f752ac.jpg";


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
    outputRange: [15, 8, 0],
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
        return next; // dots ko bhi update rakhega
      });
    }, 3000); // 3 seconds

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
            <TouchableOpacity style={[s.iconBtn, { backgroundColor: C.accent + "AA", marginRight: scale(8) }]}>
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
              <MaterialCommunityIcons name="phone" size={moderateScale(25)} color={C.info} />
              <Text style={[s.quickTxt, { color: C.onBackground }]}>Call</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.quickBtn}>
              <MaterialCommunityIcons name="chat-processing" size={moderateScale(25)} color={C.info} />
              <Text style={[s.quickTxt, { color: C.onBackground }]}>Chat</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.quickBtn}>
              <MaterialCommunityIcons name="calendar" size={moderateScale(25)} color={C.info} />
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

const s = StyleSheet.create({
  headerWrap: {
    position: "absolute",
    top: 0, left: 0, right: 0,
    overflow: "hidden",
    alignItems: "stretch",
    justifyContent: "flex-start"

  },
  headerImg: {
    width: "100%",
    height: "100%",
  },

  dotsWrap: {
    position: "absolute",
    bottom: verticalScale(30), // was 70; keep it near bottom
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
