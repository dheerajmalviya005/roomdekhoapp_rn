import React, { useEffect, useRef } from "react";
import { TouchableOpacity, View, Text, Animated, StyleSheet } from "react-native";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { moderateScale, scale, verticalScale } from "react-native-size-matters";


export default function BellBadge({
    count = 0,
    size = moderateScale(18),
    onPress,
    iconColor = "#222",
    badgeBg = "#ff3b30",
    badgeTextColor = "#fff",
    containerStyle,
    accessibilityLabel = "Notifications",
    pulse = true,
}) {
    const bell = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (!pulse) return;
        const loop = Animated.loop(
            Animated.sequence([
                Animated.timing(bell, { toValue: 1, duration: 900, useNativeDriver: true }),
                Animated.timing(bell, { toValue: 0, duration: 900, useNativeDriver: true }),
            ])
        );
        loop.start();
        return () => loop.stop();
    }, [bell, pulse]);

    const scaleBell = bell.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] });
    const rota = bell.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "8deg"] });

    const content = (
        <Animated.View style={{ transform: [{ scale: scaleBell }, { rotate: rota }] }}>
            <MaterialCommunityIcons name="bell-outline" size={size} color={iconColor} />
            {count > 0 ? (
                <View style={[styles.badge, { backgroundColor: badgeBg }]}>
                    <Text style={[styles.badgeTxt, { color: badgeTextColor }]}>
                        {count > 99 ? "99+" : count}
                    </Text>
                </View>
            ) : null}
        </Animated.View>
    );

    if (onPress) {
        return (
            <TouchableOpacity
                onPress={onPress}
                activeOpacity={0.9}
                accessibilityRole="button"
                accessibilityLabel={accessibilityLabel}
                style={containerStyle}
            >
                {content}
            </TouchableOpacity>
        );
    }

    return <View style={containerStyle}>{content}</View>;
}

const styles = StyleSheet.create({
    badge: {
        position: "absolute",
        top: -13,
        right: -15,
        minWidth: scale(18),
        height: scale(18),
        borderRadius: scale(9),
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: scale(4),
    },
    badgeTxt: {
        fontWeight: "900",
        fontSize: moderateScale(10),
    },
});
