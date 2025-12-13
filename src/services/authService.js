import { axiosInstance } from "../api/axiosInstance";
import AsyncStorage from "@react-native-async-storage/async-storage";
import API from "../api/apiEndpoints";

const decodeJWT = (token) => {
    try {
        const parts = token.split(".");
        if (parts.length !== 3) return null;

        const base64url = parts[1];
        const base64 = base64url.replace(/-/g, "+").replace(/_/g, "/");
        const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
        const json = Buffer.from(padded, "base64").toString("utf8");
        return JSON.parse(json);
    } catch (e) {
        console.log("JWT decode error:", e);
        return null;
    }
};



export const loginUser = async (email, password) => {
    try {
        const formData = new URLSearchParams();
        formData.append("username", email);
        formData.append("password", password);

        const res = await axiosInstance.post(API.LOGIN, formData.toString(), {
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
        });

        const token = res?.data?.access_token;
        const tokenType = (res?.data?.token_type || "Bearer")
            .toString().trim()
            .replace(/^bearer$/i, "Bearer")
            .replace(/^jwt$/i, "JWT");

        if (token) {
            await AsyncStorage.multiSet([
                ["token", token],
                ["access_token", token],
                ["token_type", tokenType],
            ]);

            const payload = decodeJWT(token);
            console.log(" Decoded JWT payload:", payload);

            await AsyncStorage.setItem("user_payload", JSON.stringify(payload || {}));
            console.log(" Token & payload saved successfully");

            return { data: res.data, payload };
        } else {
            console.log(" No token found in response:", res.data);
            return { data: res.data, payload: null };
        }
    } catch (error) {
        console.log(" Login Error Details:");
        console.log("Response data:", error.response?.data);
        console.log("Status:", error.response?.status);
        console.log("Request body:", { email, password });
        throw error;
    }
};


export const getStoredUserPayload = async () => {
    try {
        const raw = await AsyncStorage.getItem("user_payload");
        return raw ? JSON.parse(raw) : null;
    } catch (e) {
        console.log("read user_payload error:", e);
        return null;
    }
};



export const registerUser = async (payload) => {
  const url = API?.REGISTER || "/auth/register/"; // server par slash hai to yahi rakho

  const res = await axiosInstance.post(url, payload, {
    // public endpoint => header hata do (interceptor ke baad bhi surety)
    transformRequest: [
      (data, headers) => {
        if (headers && "Authorization" in headers) delete headers.Authorization;
        return JSON.stringify(data);
      },
    ],
    headers: {
      "Content-Type": "application/json",
      // Authorization intentionally omitted
    },
  });

  return {
    ok: res.status >= 200 && res.status < 300,
    status: res.status,
    data: res.data,
  };
};



const maskToken = (t) => {
    if (!t) return "(none)";
    const head = t.slice(0, 8);
    const tail = t.slice(-6);
    return `${head}…${tail} (len:${t.length})`;
};

export const logoutUser = async () => {
    try {
        const before = await AsyncStorage.getItem("token");
        console.log("🚪 logout: token (before remove) =", maskToken(before));

        try {
            const res = await axiosInstance.post("/auth/logout");
            console.log("🛰️ server logout status:", res?.status);
        } catch (e) {
            console.log("⚠️ server logout skipped/failed:", e?.response?.status || e?.message);
        }

        await AsyncStorage.multiRemove(["token", "user_payload"]);
        delete axiosInstance.defaults.headers.common?.Authorization;

        const after = await AsyncStorage.getItem("token");
        console.log("🧹 token removed from storage? =>", after === null);
        console.log(
            "🧰 axios default Authorization header present? =>",
            !!axiosInstance.defaults.headers.common?.Authorization
        );
    } catch (err) {
        console.log("❌ logout error:", err?.message);
    }
};

export const isAuthenticated = async () => {
    const token = await AsyncStorage.getItem("token");
    return !!token;
};











export const debugToken = async () => {
    const t = await AsyncStorage.getItem("token");
    if (!t) return console.log("🔎 No token in storage");
    try {
        const [, payloadB64] = t.split(".");
        const json = JSON.parse(
            Buffer.from(payloadB64.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8")
        );
        const now = Math.floor(Date.now() / 1000);
        console.log("🔎 JWT payload:", {
            iss: json.iss, aud: json.aud, sub: json.sub, scope: json.scope,
            exp: json.exp, exp_in_s: (json.exp ? json.exp - now : null),
        });
    } catch (e) {
        console.log("🔎 decode fail:", e?.message || e);
    }
};
