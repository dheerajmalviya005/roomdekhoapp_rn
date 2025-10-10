import React, { useMemo } from "react";
import { View } from "react-native";
import { scale } from "react-native-size-matters";
import Dropdown from "./Dropdown/Dropdown";
import { useTheme, themeNames } from "./theme";
import { View as RNView } from "react-native";


export default function ThemeDropdown() {
    const { theme, themeName, setThemeName } = useTheme();

    const options = useMemo(
        () =>
            themeNames.map((n) => ({
                label: n,
                value: n,
                dot:
                    n === "light" ? "#1940b4ff" : n === "dark" ? "#8aa0ff" : "#1D4ED8",
            })),
        []
    );

    return (
        <Dropdown
            options={options}
            value={themeName}
            onChange={setThemeName}
            colors={theme}
            placeholder="Choose theme"
            getLabel={(opt) => opt.label}
            getValue={(opt) => opt.value}
            renderItemLeft={(opt) => (
                <RNView
                    style={{
                        width: scale(10),
                        height: scale(10),
                        borderRadius: scale(5),
                        marginRight: scale(8),
                        backgroundColor: opt.dot,
                    }}
                />
            )}
        />
    );
}
