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

        if (token) {
            await AsyncStorage.setItem("token", token);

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



export const registerUser = async (body) => {
    const res = await axiosInstance.post(API.REGISTER, body, {
        headers: { "Content-Type": "application/json" },
    });
    return res.data;
};





export const logoutUser = async () => {
    try {
        await axiosInstance.post(API.LOGOUT).catch(() => { });
    } finally {
        await AsyncStorage.multiRemove(["token", "user_payload"]);
        delete axiosInstance.defaults.headers.common?.Authorization;
    }
};

export const isAuthenticated = async () => {
    const token = await AsyncStorage.getItem("token");
    return !!token;
};