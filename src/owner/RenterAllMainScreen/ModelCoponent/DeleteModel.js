import React, { useRef, useEffect } from "react";
import { View, Text, TouchableOpacity, Animated, StyleSheet } from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { useTheme } from "../../../Constant/theme";

export default function ConfirmModal({
    visible,
    title = "Are you sure?",
    subtitle = "",
    confirmText = "Confirm",
    cancelText = "Cancel",
    danger = false,
    onConfirm,
    onCancel,
}) {
    const { theme: T, themeName } = useTheme();
    const fade = useRef(new Animated.Value(0)).current;
    const scaleIn = useRef(new Animated.Value(0.92)).current;

    useEffect(() => {
        if (visible) {
            Animated.parallel([
                Animated.timing(fade, { toValue: 1, duration: 180, useNativeDriver: true }),
                Animated.spring(scaleIn, { toValue: 1, useNativeDriver: true, friction: 7, tension: 110 }),
            ]).start();
        } else {
            fade.setValue(0);
            scaleIn.setValue(0.92);
        }
    }, [visible]);

    if (!visible) return null;

    return (
        <View style={s.root} pointerEvents="box-none">
            <Animated.View style={[s.backdrop, { backgroundColor: T.overlay, opacity: fade }]} />
            <Animated.View
                style={[
                    s.card,
                    { backgroundColor: T.elevated, borderColor: T.border, transform: [{ scale: scaleIn }] },
                ]}
            >
                <View style={s.head}>
                    <View style={[s.iconWrap, { backgroundColor: (danger ? T.error : T.info) + "1A" }]}>
                        <MaterialCommunityIcons
                            name={danger ? "trash-can-outline" : "information-outline"}
                            size={moderateScale(20)}
                            color={danger ? T.error : T.info}
                        />
                    </View>
                    <Text style={[s.title, { color: T.onBackground }]} numberOfLines={2}>{title}</Text>
                </View>

                {!!subtitle && (
                    <Text style={[s.subtitle, { color: T.muted }]}>{subtitle}</Text>
                )}

                <View style={s.actions}>
                    <TouchableOpacity
                        onPress={onCancel}
                        style={[s.btnBase,s.btnGhost, { borderColor: T.border, backgroundColor: T.surface }]}
                    >
                        <Text style={[s.btnGhostTxt, { color: T.onBackground }]}>{cancelText}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={onConfirm}
                        style={[s.btnSolid, { backgroundColor: danger ? T.error : T.primary }]}
                    >
                        <MaterialCommunityIcons
                            name={danger ? "delete-outline" : "check"}
                            size={moderateScale(16)}
                            color={danger ? T.onError : T.onPrimary}
                        />
                        <Text style={[
                            s.btnSolidTxt,
                            { color: danger ? T.onError : T.onPrimary },
                        ]}>
                            {confirmText}
                        </Text>
                    </TouchableOpacity>
                </View>
            </Animated.View>
        </View>
    );
}

const s = StyleSheet.create({
    root: { ...StyleSheet.absoluteFillObject, justifyContent: "center", alignItems: "center", zIndex: 100 },
    backdrop: { ...StyleSheet.absoluteFillObject },
    card: {
        width: "88%", maxWidth: 460, borderRadius: scale(14), borderWidth: 1, padding: scale(14),
        shadowColor: "#000", shadowOpacity: 0.15, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 6,
    },
    head: { flexDirection: "row", alignItems: "center" },
    iconWrap: {
        width: scale(36), height: scale(36), borderRadius: scale(10),
        alignItems: "center", justifyContent: "center", marginRight: scale(10),
    },
    title: { fontSize: moderateScale(16), fontWeight: "800", flex: 1 },
    subtitle: { marginTop: verticalScale(8), fontSize: moderateScale(12), lineHeight: 18 },
    actions: { flexDirection: "row", justifyContent: "flex-end", marginTop: verticalScale(14) },
    
    btnGhost: {
        height: verticalScale(40), paddingHorizontal: scale(14), borderRadius: scale(10),
        borderWidth: 1, alignItems: "center", justifyContent: "center", marginRight: scale(8),
    },
    btnGhostTxt: { fontWeight: "800", fontSize: moderateScale(12) },
    btnSolid: {
        height: verticalScale(40), paddingHorizontal: scale(14), borderRadius: scale(10),
        alignItems: "center", justifyContent: "center", flexDirection: "row",
    },
    btnSolidTxt: { marginLeft: scale(6), fontWeight: "800", fontSize: moderateScale(12) },
});
