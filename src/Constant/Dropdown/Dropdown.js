import React, { useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  FlatList,
  Dimensions,
  StyleSheet as RNStyleSheet,
} from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";

export default function Dropdown({
  options = [],
  value,
  onChange,
  colors = {
    bg: "#FFFFFF",
    white: "#FFFFFF",
    text: "#0B1220",
    sub: "#6B7280",
    faint: "#9CA3AF",
    line: "#E5E7EB",
    primary: "#1677FF",
  },
  placeholder = "Select…",
  getLabel = (opt) => String(opt?.label ?? opt),
  getValue = (opt) => (opt?.value !== undefined ? opt.value : opt),
  openDefault = false,
  openDirection = "auto",
  containerStyle,
  triggerStyle,
  menuStyle,
  itemStyle,
  labelStyle,
  renderItemLeft,
  renderItemRight,
  disabled = false,
}) {
  const [open, setOpen] = useState(openDefault);
  const [openUp, setOpenUp] = useState(false);
  const [triggerH, setTriggerH] = useState(verticalScale(46));
  const [triggerY, setTriggerY] = useState(0);

  const containerRef = useRef(null);
  const triggerRef = useRef(null);

  const selectedOption = useMemo(
    () => options.find((o) => getValue(o) === value),
    [options, value, getValue]
  );

  const toggleOpen = () => {
    if (disabled) return;
    if (openDirection === "auto" || openDirection === "up") {
      triggerRef.current?.measureInWindow?.((x, y, w, h) => {
        setTriggerY(y);
        setTriggerH(h || triggerH);

        if (openDirection === "up") {
          setOpenUp(true);
        } else {
          const winH = Dimensions.get("window").height;
          const spaceBelow = winH - (y + (h || triggerH));
          const spaceAbove = y;
          setOpenUp(spaceBelow < 220 && spaceAbove > spaceBelow);
        }
        setOpen((v) => !v);
      });
    } else {
      setOpenUp(false);
      setOpen((v) => !v);
    }
  };

  return (
    <View
      ref={containerRef}
      style={[styles.container, containerStyle]}
      onLayout={() => {}}
    >
      <Pressable
        ref={triggerRef}
        disabled={disabled}
        onLayout={(e) => setTriggerH(e.nativeEvent.layout.height || triggerH)}
        onPress={toggleOpen}
        style={[
          styles.trigger,
          {
            backgroundColor: colors.white,
            borderColor: colors.line,
            opacity: disabled ? 0.6 : 1,
          },
          triggerStyle,
        ]}
      >
        <Text
          numberOfLines={1}
          style={[
            styles.triggerText,
            { color: selectedOption ? colors.text : colors.faint },
            labelStyle,
          ]}
        >
          {selectedOption ? getLabel(selectedOption) : placeholder}
        </Text>
        <MaterialCommunityIcons
          name={open ? "chevron-up" : "chevron-down"}
          size={moderateScale(22)}
          color={colors.faint}
        />
      </Pressable>

      {open && (
        <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setOpen(false)}
          />

          <View
            style={[
              styles.menu,
              {
                borderColor: colors.line,
                backgroundColor: colors.white,
                top: openUp ? undefined : triggerH + verticalScale(8),
                bottom: openUp ? triggerH + verticalScale(8) : undefined,
              },
              menuStyle,
            ]}
          >
            <FlatList
              data={options}
              keyExtractor={(_, idx) => String(idx)}
              renderItem={({ item, index }) => {
                const v = getValue(item);
                const selected = v === value;
                return (
                  <Pressable
                    onPress={() => {
                      onChange?.(v);
                      setOpen(false);
                    }}
                    style={[
                      styles.item,
                      {
                        backgroundColor: selected ? colors.bg : colors.white,
                        borderTopColor: colors.line,
                      },
                      index === 0 && { borderTopWidth: 0 },
                      itemStyle,
                    ]}
                  >
                    {renderItemLeft ? renderItemLeft(item, selected, index) : null}

                    <Text
                      style={[
                        styles.itemLabel,
                        { color: colors.text },
                        labelStyle,
                      ]}
                      numberOfLines={1}
                    >
                      {getLabel(item)}
                    </Text>

                    {renderItemRight ? (
                      renderItemRight(item, selected, index)
                    ) : selected ? (
                      <MaterialCommunityIcons
                        name="check"
                        size={moderateScale(18)}
                        color={colors.primary}
                      />
                    ) : null}
                  </Pressable>
                );
              }}
              ItemSeparatorComponent={() => (
                <View style={[styles.sep, { backgroundColor: colors.line }]} />
              )}
            />
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    alignSelf: "center",
    position: "relative",
    zIndex: 99,       
    elevation: 3,     
  },
  trigger: {
    height: verticalScale(46),
    borderRadius: moderateScale(10),
    borderWidth: 1,
    paddingHorizontal: scale(12),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  triggerText: { fontSize: moderateScale(14) },

  menu: {
    position: "absolute",
    left: 0,
    right: 0,
    marginTop: verticalScale(0),
    borderWidth: 1,
    borderRadius: moderateScale(10),
    overflow: "hidden",
    maxHeight: verticalScale(220),
    zIndex: 999,       
    elevation: 8,      
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
  },

  item: {
    minHeight: verticalScale(44),
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(10),
    flexDirection: "row",
    alignItems: "center",
  },
  itemLabel: { flex: 1, fontSize: moderateScale(14) },
  sep: { height: RNStyleSheet.hairlineWidth },
});
