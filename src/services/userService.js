import axios from "axios";
import { axiosInstance } from "../api/axiosInstance";
import API from "../api/apiEndpoints";

export const getSuggestions = async (query) => {
  try {
    const response = await axios.get(
      `${API.SUGGEST}?q=${encodeURIComponent(query)}`
    );
    console.log("✅ Suggest API Data:", response.data);
    return response.data; 
  } catch (error) {
    console.error("❌ Suggest API Error:", error);
    throw error;
  }
};




export const createRoom = async (payload) => {
  console.log("🛰️ CreateRoom → payload:", payload);
  const res = await axiosInstance.post(API.CREATE_ROOM, payload, {
    validateStatus: () => true, 
  });
  console.log("🌟 CreateRoom → status:", res.status);
  console.log("🌟 CreateRoom → data:", res.data);
  if (res.status < 200 || res.status >= 300) {
    throw new Error(JSON.stringify(res.data));
  }
  return res.data;
};