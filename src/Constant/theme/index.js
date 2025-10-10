import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import palette from "./palette.json";

const THEME_KEY = "app_theme_key";

const modes = Object.keys(palette);

console.log("modes : ",modes)

const ThemeCtx = createContext({
  theme: palette.light,
  themeName: modes?.[0] || "light",
  setThemeName: (_name) => {}
});

export function ThemeProvider({ initial = "light", children }) {
  const [themeName, setThemeName] = useState(initial);

  useEffect(() => {
    (async () => {
      const saved = await AsyncStorage.getItem(THEME_KEY);
      if (saved && palette[saved]) setThemeName(saved);
    })();
  }, []);

  const theme = useMemo(() => palette[themeName] || palette.light, [themeName]);

  const value = useMemo(
    () => ({
      theme,
      themeName,
      setThemeName: async (name) => {
        if (!palette[name]) return;
        await AsyncStorage.setItem(THEME_KEY, name);
        setThemeName(name);
      }
    }),
    [theme, themeName]
  );

  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>;
}

export const useTheme = () => useContext(ThemeCtx);
export const themeNames = Object.keys(palette); 
