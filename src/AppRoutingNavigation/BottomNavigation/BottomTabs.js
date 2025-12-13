import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Platform,
  Keyboard,
  StyleSheet,
} from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import LinearGradient from "react-native-linear-gradient";

import HomeScreen from "../../AllMainScreenComponents/HomeMainScreenComponent/HomeScreen";
import WishListScreen from "../../AllMainScreenComponents/WishlistMainScreenComponent/WishlistScreen";
import TanentProfileScreen from "../../AllMainScreenComponents/ProfileComponent/TenantProfileScreen";
import ChatListScreen from "../../AllMainScreenComponents/HomeMainScreenComponent/HomeScreenSubComponent/ChatsListScreen";

function Screen({ label }) {
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
      <Text style={{ fontSize: moderateScale(18) }}>{label}</Text>
    </View>
  );
}

const SupportScreen = () => <Screen label="Support" />;

const T = {
  primary: "#667eea",
  primaryLight: "#764ba2",
  secondary: "#f093fb",
  accent: "#43e97b",
  white: "#FFFFFF",
  lightGray: "#F8F9FA",
  darkGray: "#6B7280",
  black: "#1F2937",
  shadow: "#00000010",
  success: "#10B981",
  info: "#3B82F6",
  warning: "#F59E0B",
};

const TAB_CONFIG = [
  {
    name: "Home",
    icon: "layers-triple-outline",
    activeIcon: "layers-triple",
    gradient: ["#667eea", "#764ba2"],
    label: "Home",
  },
  {
    name: "WishList",
    icon: "heart-outline",
    activeIcon: "heart",
    gradient: ["#f97373", "#f43f5e"],
    label: "Wishlist",
  },
  {
    name: "Support",
    icon: "headset-outline",
    activeIcon: "headset",
    gradient: ["#43e97b", "#38f9d7"],
    label: "Support",
  },
  {
    name: "Chat",
    icon: "message-text-outline",
    activeIcon: "message-text",
    gradient: ["#f093fb", "#f5576c"],
    label: "Chat",
  },
  {
    name: "Profile",
    icon: "account-outline",
    activeIcon: "account",
    gradient: ["#4facfe", "#00f2fe"],
    label: "Profile",
  },
];

function CustomTabBar({ state, descriptors, navigation }) {
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const showEvt =
      Platform.OS === "android" ? "keyboardDidShow" : "keyboardWillShow";
    const hideEvt =
      Platform.OS === "android" ? "keyboardDidHide" : "keyboardWillHide";

    const showSub = Keyboard.addListener(showEvt, () =>
      setKeyboardVisible(true)
    );
    const hideSub = Keyboard.addListener(hideEvt, () =>
      setKeyboardVisible(false)
    );

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  if (keyboardVisible) return null;

  return (
    <View style={styles.container} pointerEvents="box-none">
      {/* floating glass card */}
      <View style={styles.tabWrapper}>
        <View style={styles.tabBar}>
          {state.routes.map((route, index) => {
            const { options } = descriptors[route.key];
            const label = options.tabBarLabel ?? options.title ?? route.name;
            const isFocused = state.index === index;

            const onPress = () => {
              const event = navigation.emit({
                type: "tabPress",
                target: route.key,
                canPreventDefault: true,
              });
              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            };

            const config = TAB_CONFIG.find((t) => t.name === route.name);

            return (
              <TouchableOpacity
                key={route.key}
                activeOpacity={0.7}
                accessibilityRole="button"
                onPress={onPress}
                style={styles.tabButton}
              >
                <View style={styles.tabContent}>
                  {/* icon */}
                  <View
                    style={[
                      styles.iconContainer,
                      isFocused && styles.iconContainerActive,
                      { transform: [{ translateY: isFocused ? -5 : 0 }] },
                    ]}
                  >
                    {isFocused ? (
                      <LinearGradient
                        colors={config?.gradient || [T.primary, T.primaryLight]}
                        style={styles.iconGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                      >
                        <MaterialCommunityIcons
                          name={config?.activeIcon || config?.icon || "circle"}
                          size={moderateScale(22)}
                          color={T.white}
                        />
                      </LinearGradient>
                    ) : (
                      <View style={styles.iconWrapper}>
                        <MaterialCommunityIcons
                          name={config?.icon || "circle"}
                          size={moderateScale(20)}
                          color={T.darkGray}
                        />
                      </View>
                    )}
                  </View>

                  {/* label */}
                  <Text
                    style={[
                      styles.tabLabel,
                      isFocused && styles.tabLabelActive,
                      isFocused && {
                        color: config?.gradient ? config.gradient[0] : T.primary,
                      },
                    ]}
                    numberOfLines={1}
                    ellipsizeMode="clip"
                  >
                    {config?.label || label}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* subtle top glow line (optional) */}
      <LinearGradient
        colors={[`${T.primary}10`, `${T.primaryLight}05`, "transparent"]}
        style={styles.topBorder}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      />
    </View>
  );
}

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "transparent",
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          elevation: 0,
          borderTopWidth: 0,
        },
      }}
      tabBar={(props) => <CustomTabBar {...props} />}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="WishList" component={WishListScreen} />
      <Tab.Screen name="Support" component={SupportScreen} />
      <Tab.Screen name="Chat" component={ChatListScreen} />
      <Tab.Screen name="Profile" component={TanentProfileScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: scale(10),
    paddingBottom:
      Platform.OS === "ios" ? verticalScale(8) : verticalScale(4),
  },
  tabWrapper: {
    borderRadius: scale(26),
    backgroundColor: "rgba(255,255,255,0.44)", // glass
    overflow: "visible",
  },
  tabBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: scale(8),
    height: verticalScale(64),
    position: "relative",
  },
  tabButton: {
    flex: 1,
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  tabContent: {
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    width: "100%",
  },
  iconContainer: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    alignItems: "center",
    justifyContent: "center",
    marginBottom: verticalScale(4),
    backgroundColor: "transparent",
  },
  iconContainerActive: {
    shadowColor: T.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  iconGradient: {
    width: "100%",
    height: "100%",
    borderRadius: scale(20),
    alignItems: "center",
    justifyContent: "center",
  },
  iconWrapper: {
    width: "100%",
    height: "100%",
    borderRadius: scale(20),
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: T.lightGray,
  },
  tabLabel: {
    fontSize: moderateScale(11),
    fontWeight: "500",
    color: T.darkGray,
    letterSpacing: 0.1,
    textAlign: "center",
    minWidth: scale(60),
    maxWidth: scale(80),
    paddingHorizontal: scale(2),
  },
  tabLabelActive: {
    fontWeight: "700",
    fontSize: moderateScale(12),
    color: T.primary,
  },
  topBorder: {
    position: "absolute",
    top: 0,
    left: scale(35),
    right: scale(35),
    height: 1.5,
    borderRadius: 0.75,
  },
});
