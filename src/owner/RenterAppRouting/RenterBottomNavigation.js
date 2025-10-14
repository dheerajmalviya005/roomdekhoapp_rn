import React, { useMemo, useRef, useEffect, useState } from "react";
import { View, Text, TouchableOpacity, Animated, Platform, Keyboard } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import RenterHome from '../RenterAllMainScreen/RenterHomeComponent/RenterHome';
import CreateRoomScreen from '../RenterAllMainScreen/RentalCreateRoomComponent/CreateRoomScreen';
import RentalSupportScreen from '../RenterAllMainScreen/RentalSupportComponent/SupportScreen';
import ProfileScreen from '../RenterAllMainScreen/RenterProfileComponent/ProfileScreen';
import ChatsListScreen from '../RenterAllMainScreen/RentalChatComponent/ChatListScreen'

const T = {
  activeBg: "#FFE7E7",
  activeIcon: "#1F2740",
  inactiveIcon: "#222222",
  inactiveText: "#9CA3AF",
  activeText: "#1F2740",
};

function CustomTabBar({ state, descriptors, navigation }) {
  const [barW, setBarW] = React.useState(0);
  const routesLen = state.routes.length;
  const itemW = useMemo(() => (barW > 0 ? barW / routesLen : 0), [barW, routesLen]);

  const [keyboardVisible, setKeyboardVisible] = useState(false);
  useEffect(() => {
    const showEvt = Platform.OS === "android" ? "keyboardDidShow" : "keyboardWillShow";
    const hideEvt = Platform.OS === "android" ? "keyboardDidHide" : "keyboardWillHide";

    const showSub = Keyboard.addListener(showEvt, () => setKeyboardVisible(true));
    const hideSub = Keyboard.addListener(hideEvt, () => setKeyboardVisible(false));

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const x = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (itemW === 0) return;
    x.setValue(state.index * itemW);
  }, [itemW]);

  useEffect(() => {
    if (itemW === 0) return;
    Animated.spring(x, {
      toValue: state.index * itemW,
      useNativeDriver: true,
      friction: 10,
      tension: 120,
    }).start();
  }, [state.index, itemW, x]);

  const pillH = verticalScale(24);
  const pillW = scale(54);
  const pillR = pillH / 2;
  const topGap = verticalScale(6);

  const tx =
    itemW === 0
      ? 0
      : Animated.add(x, new Animated.Value((itemW - pillW) / 2));

  if (keyboardVisible) {
    return null;
  }

  return (
    <View
      style={{
        paddingVertical: verticalScale(6),
        backgroundColor: "#FFFFFF",
        borderTopWidth: 0.5,
        borderTopColor: "#E5E7EB",
      }}
      onLayout={(e) => setBarW(e.nativeEvent.layout.width)}
    >
      <View
        style={{
          height: verticalScale(56),
          alignItems: "center",
          flexDirection: "row",
          justifyContent: "space-between",
        }}
      >
        {itemW > 0 && (
          <Animated.View
            style={{
              position: "absolute",
              top: topGap,
              height: pillH,
              width: pillW,
              transform: [{ translateX: tx }],
              backgroundColor: T.activeBg,
              borderRadius: pillR,
            }}
          />
        )}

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

          let iconName = "account-outline";
          switch (route.name) {
            case "Home":
              iconName = "layers-triple-outline";
              break;
            case "Create Room":
              iconName = "home-plus-outline";
              break;
            case "Support":
              iconName = "headset";
              break;
            case "Chat":
              iconName = "message-text-outline";
              break;
            case "Profile":
              iconName = "account-outline";
              break;
          }


          return (
            <TouchableOpacity
              key={route.key}
              activeOpacity={0.8}
              accessibilityRole="button"
              onPress={onPress}
              style={{
                width: itemW || undefined,
                flex: itemW ? undefined : 1,
                height: "100%",
                alignItems: "center",
                justifyContent: "flex-start",
              }}
            >
              <View
                style={{
                  marginTop: topGap,
                  height: pillH,
                  width: pillW,
                  alignItems: "center",
                  justifyContent: "center",
                  zIndex: 1,
                }}
              >
                <MaterialCommunityIcons
                  name={iconName}
                  size={moderateScale(20)}
                  color={isFocused ? T.activeIcon : T.inactiveIcon}
                  style={{ opacity: isFocused ? 1 : 0.92 }}
                />
              </View>

              <Text
                style={{
                  marginTop: verticalScale(4),
                  fontSize: moderateScale(12),
                  fontWeight: "500",
                  color: T.inactiveText,
                }}
                numberOfLines={1}
              >
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
      }}
      tabBar={(props) => <CustomTabBar {...props} />}
    >
      <Tab.Screen name="Home" component={RenterHome} />
      <Tab.Screen name="Create Room" component={CreateRoomScreen} />
      <Tab.Screen name="Support" component={RentalSupportScreen} />
      <Tab.Screen name="Chat" component={ChatsListScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
