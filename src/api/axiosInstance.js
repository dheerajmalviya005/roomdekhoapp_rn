import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import BASE_URL from "./baseUrl";

export const axiosInstance = axios.create({
  baseURL: String(BASE_URL || "").replace(/\/+$/, ""),
  headers: { Accept: "application/json", "Content-Type": "application/json" },
  timeout: 30000,
});

const getAuthToken = async () => {
  let t = await AsyncStorage.getItem("access_token");
  if (!t) t = await AsyncStorage.getItem("token");
  if (t && t.startsWith("{")) {
    try {
      const obj = JSON.parse(t);
      t = obj?.access_token || obj?.token || "";
    } catch { }
  }
  t = String(t || "").trim().replace(/^["']|["']$/g, "").replace(/^Bearer\s+/i, "");
  return t;
};

axiosInstance.interceptors.request.use(
  async (config) => {
    const headers = (config.headers ||= {});

    const url = String(config.url || "");
    const isPublic = /\/auth\/(login|register|forgot|reset)/i.test(url);

    try {
      if (!isPublic) {
        const token = await getAuthToken();
        let tokenType = (await AsyncStorage.getItem("token_type")) || "Bearer";
        if (/^bearer$/i.test(tokenType)) tokenType = "Bearer";
        if (token) headers.Authorization = `${tokenType} ${token}`;
      } else {
        if ("Authorization" in headers) delete headers.Authorization;
      }

      let absUrl = url;
      if (!/^https?:\/\//i.test(absUrl)) {
        const base = (config.baseURL || "").replace(/\/+$/, "");
        const path = url.replace(/^\/+/, "");
        absUrl = `${base}/${path}`;
      }
      const h = String(headers.Authorization || "");
      const short = h ? h.slice(0, 12) + "…" + h.slice(-6) : "(none)";
      console.log("➡️", absUrl, "Auth?", !!h);
      if (h) console.log("🔑 Auth header:", short, `(scheme:${h.split(" ")[0]})`);
    } catch (err) {
      console.log("Error fetching token:", err);
    }
    return config;
  },
  (error) => Promise.reject(error)
);


axiosInstance.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err?.response?.status === 401) {
      console.log("🔒 401 from", err?.config?.url, "→", err?.response?.data);
    }
    return Promise.reject(err);
  }
);
