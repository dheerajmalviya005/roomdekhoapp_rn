import React, { useMemo, useRef, useEffect } from "react";
import { View, Text, TouchableOpacity, Animated, Dimensions, Platform } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import HomeScreen from '../../AllMainScreenComponents/HomeMainScreenComponent/HomeScreen'
import WishListScreen from '../../AllMainScreenComponents/WishlistMainScreenComponent/WishlistScreen'
import TanentProfileScreen from '../../AllMainScreenComponents/ProfileComponent/TenantProfileScreen'
import ChatListScreen from '../../AllMainScreenComponents/HomeMainScreenComponent/HomeScreenSubComponent/ChatsListScreen'

function Screen({ label }) {
    return (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
            <Text style={{ fontSize: moderateScale(18) }}>{label}</Text>
        </View>
    );
}

const SupportScreen = () => <Screen label="Support" />;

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

    const x = useRef(new Animated.Value(state.index * itemW)).current;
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
            : Animated.add(
                x,
                new Animated.Value((itemW - pillW) / 2)
            );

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
                    const label =
                        options.tabBarLabel ?? options.title ?? route.name;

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

                    const iconName =
                        route.name === "Home" ? "layers-triple-outline" :
                            route.name === "WishList" ? "heart-outline" :
                                route.name === "Support" ? "headset" :
                                    route.name === "Chat" ? "message-text-outline" :
                                        "account-outline";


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
                tabBarStyle: { display: "none" },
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














































