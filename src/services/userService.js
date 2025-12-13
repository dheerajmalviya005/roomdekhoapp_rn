import axios from "axios";
import { axiosInstance } from "../api/axiosInstance";
import API from "../api/apiEndpoints";
export const getSuggestions = async (query) => {
  try {
    const res = await axiosInstance.get(API.SUGGEST, {
      params: { q: query },
    });
    console.log("✅ Suggest API Data:", res.data);
    return res.data;
  } catch (error) {
    console.error("❌ Suggest API Error:", error?.message || error);
    throw error;
  }
};
export const createRoom = async (payload, accessToken) => {
  console.log("🛰️ CreateRoom → payload:", payload);

  const res = await axiosInstance.post(API.CREATE_ROOM, payload, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    validateStatus: () => true,
  });

  console.log("🌟 CreateRoom → status:", res.status);
  console.log(
    "🌟 CreateRoom → data:",
    typeof res.data === "object" ? JSON.stringify(res.data, null, 2) : res.data
  );

  if (res.status < 200 || res.status >= 300) {
    const err = new Error("CreateRoom failed");
    err.status = res.status;
    err.data = res.data;
    throw err;
  }

  return res.data;
};
export const updateRoom = async (roomId, payload, accessToken) => {
  if (!roomId) {
    throw new Error("updateRoom: roomId is required but missing");
  }

  console.log("🛰️ updateRoom → roomId:", roomId);
  console.log(
    "🛰️ updateRoom → payload:",
    typeof payload === "object" ? JSON.stringify(payload, null, 2) : payload
  );

  const url = `/rooms/${encodeURIComponent(roomId)}`;
  console.log("🛰️ updateRoom → URL:", url);

  const res = await axiosInstance.patch(url, payload, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    validateStatus: () => true,
  });

  console.log("🌟 updateRoom → status:", res.status);
  console.log(
    "🌟 updateRoom → data:",
    typeof res.data === "object" ? JSON.stringify(res.data, null, 2) : res.data
  );

  if (res.status < 200 || res.status >= 300) {
    const err = new Error("updateRoom failed");
    err.status = res.status;
    err.data = res.data;
    console.log("❌ updateRoom → error:", err.status, err.data);
    throw err;
  }

  return res.data;
};
const absolutize = (url) => {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;
  const base = axiosInstance?.defaults?.baseURL || "";
  return `${base.replace(/\/$/, "")}${url.startsWith("/") ? url : `/${url}`}`;
};
export const uploadFile = async ({ kind = "image", file, roomId = "", onProgress }) => {
  if (!roomId) {
    throw new Error("uploadFile: roomId is required but missing");
  }

  const isVideo = kind === "video";

  const endpoint = isVideo
    ? `/rooms/${encodeURIComponent(roomId)}/video`
    : `/rooms/${encodeURIComponent(roomId)}/images`;

  console.log(
    "📤 uploadFile → kind:",
    kind,
    "roomId:",
    roomId,
    "file:",
    file,
    "endpoint:",
    endpoint
  );

  const formData = new FormData();

  formData.append("file", {
    uri: file.uri,
    type: file.type || (isVideo ? "video/mp4" : "image/jpeg"),
    name:
      file.fileName ||
      `upload_${Date.now()}.${isVideo ? "mp4" : "jpg"}`,
  });

  try {
    const res = await axiosInstance.post(endpoint, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      onUploadProgress: (evt) => {
        if (!evt.total) return;
        const pct = Math.round((evt.loaded / evt.total) * 100);
        console.log("📤 uploadFile → progress:", pct, "%");
        onProgress?.(pct);
      },
      // node env ke liye, RN me ignore ho jaayega but harmless:
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
    });

    console.log(
      "📦 Upload response:",
      res.status,
      typeof res.data === "object" ? JSON.stringify(res.data, null, 2) : res.data
    );

    const data = res?.data ?? {};

    let item = null;

    if (isVideo) {
      if (data.video) item = data.video;
      else if (data.item?.video) item = data.item.video;
      else if (Array.isArray(data.items) && data.items[0]?.video)
        item = data.items[0].video;
      else item = data;
    } else {
      if (data.image) item = data.image;
      else if (Array.isArray(data.items) && data.items.length > 0)
        item = data.items[0];
      else if (data.item) item = data.item;
      else item = data;
    }

    if (!item) {
      console.log("⚠️ Upload success but no item in response:", data);
      throw new Error("Upload failed: no item returned");
    }

    const mediaObj = item.image || item.video || item;

    const rawUrl =
      mediaObj.url ||
      mediaObj.image_url ||
      mediaObj.video_url ||
      mediaObj.file_url ||
      mediaObj.file ||
      mediaObj.location ||
      mediaObj.path ||
      "";

    if (!rawUrl) {
      console.log("⚠️ Upload success but no URL in item/media:", item);
      throw new Error(
        isVideo
          ? "Upload failed: no video URL returned"
          : "Upload failed: no image URL returned"
      );
    }

    const normalized = {
      ...mediaObj,
      url: absolutize(String(rawUrl)),
      kind,
    };
    console.log("✅ Upload success (normalized):", normalized);

    return normalized;
  } catch (err) {
    // yaha se pata chalega ki truly 'Network Error' hai ya server ka response aaya
    if (err.response) {
      console.log(
        "❌ uploadFile → server responded:",
        err.response.status,
        err.response.data
      );
    } else {
      console.log("❌ uploadFile → no response (Network Error):", err.message);
    }
    throw err;
  }
};
export const patchRoomImage = async ({
  roomId,
  mediaId,
  payload,
  accessToken,
}) => {
  if (!roomId) throw new Error("patchRoomImage: roomId is required");
  if (!mediaId) throw new Error("patchRoomImage: mediaId is required");

  console.log("🛰️ patchRoomImage → roomId:", roomId);
  console.log("🖼️ patchRoomImage → mediaId (IMAGE BEING UPDATED):", mediaId);
  console.log(
    "📦 patchRoomImage → payload (about to send):",
    typeof payload === "object" ? JSON.stringify(payload, null, 2) : payload
  );

  const url = `/rooms/${encodeURIComponent(
    roomId
  )}/images/${encodeURIComponent(mediaId)}`;
  console.log("🛰️ patchRoomImage → URL:", url);

  const res = await axiosInstance.patch(url, payload, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    validateStatus: () => true,
  });

  console.log("🌟 patchRoomImage → status:", res.status);
  console.log(
    "🌟 patchRoomImage → data:",
    typeof res.data === "object" ? JSON.stringify(res.data, null, 2) : res.data
  );

  if (res.status < 200 || res.status >= 300) {
    const err = new Error("patchRoomImage failed");
    err.status = res.status;
    err.data = res.data;
    console.log("❌ patchRoomImage → error:", err.status, err.data);
    throw err;
  }

  return res.data;
};
export const fetchRooms = async ({
  sort = "distance",
  offset = 0,
  limit = 20,
} = {}) => {
  try {
    const res = await axiosInstance.get("/rooms/", {
      params: { sort, offset, limit },
    });

    console.log("🏠 fetchRooms → raw:", res.status, res.data);

    const payload = res?.data || {};
    const items = Array.isArray(payload.items) ? payload.items : [];

    const normalizedItems = items.map((item) => {
      const images =
        Array.isArray(item.images) && item.images.length
          ? item.images.map((img) => {
            const rawUrl =
              img.url ||
              img.image_url ||
              img.file_url ||
              img.location ||
              img.path ||
              "";

            const url = rawUrl ? absolutize(String(rawUrl)) : "";

            return {
              media_id: img.media_id,     // ✅ keep media_id
              url,                        // ✅ absolute URL
              uri: url,                   // ✅ for <Image source={{ uri }}>
              key: img.key,
              meta: img.meta,
            };
          })
          : [];

      return {
        id: item.room_id,
        title: item.title,
        description: item.description,
        rent: item.rent,
        deposit: item.deposit,
        availability_from: item.availability_from,
        bedrooms: item.bedrooms_count,
        bedrooms_label: item.bedrooms_label,
        sqft_area: item.sqft_area,
        furnished_type: item.furnished_type,
        floor: item.floor,
        living_preference: item.living_preference,
        tenant_preferences: item.tenant_preferences || [],
        amenities: item.amenities || [],
        rules: item.rules || [],
        location_address: item.location_address,
        location_lat: item.location_lat,
        location_long: item.location_long,
        area: item.area,
        city: item.city,
        images,               // ✅ array of objects with { media_id, url, uri, ... }
        published: item.status === "ACTIVE",
        raw: item,
      };
    });

    return {
      items: normalizedItems,
      total: payload.total ?? normalizedItems.length,
      city: payload.city,
      center_lat: payload.center_lat,
      center_lng: payload.center_lng,
      facets: payload.facets || {},
      raw: payload,
    };
  } catch (error) {
    console.error("❌ fetchRooms API Error:", error?.message || error);
    throw error;
  }
};
export const deleteRoom = async (roomId) => {
  if (!roomId) throw new Error("deleteRoom: roomId is required");

  console.log("🛰️ deleteRoom → roomId:", roomId);

  const url = `/rooms/${encodeURIComponent(roomId)}`;
  console.log("🛰️ deleteRoom → URL:", url);

  const res = await axiosInstance.delete(url, {
    // 🔐 Auth header agar axiosInstance ke interceptor se aa raha hai
    // toh yaha manually dene ki zaroorat nahi.
    validateStatus: () => true,
  });

  console.log(
    "🌟 deleteRoom → status:",
    res.status,
    typeof res.data === "object" ? JSON.stringify(res.data, null, 2) : res.data
  );

  if (res.status < 200 || res.status >= 300) {
    const err = new Error("deleteRoom failed");
    err.status = res.status;
    err.data = res.data;
    console.log("❌ deleteRoom → error:", err.status, err.data);
    throw err;
  }

  return res.data;
};
export const deleteRoomImage = async ({ roomId, mediaId, accessToken }) => {
  if (!roomId) throw new Error("deleteRoomImage: roomId is required");
  if (!mediaId) throw new Error("deleteRoomImage: mediaId is required");

  console.log("🗑️ deleteRoomImage → roomId:", roomId, "mediaId:", mediaId);

  const url = `/rooms/${encodeURIComponent(roomId)}/images/${encodeURIComponent(mediaId)}`;
  console.log("🗑️ deleteRoomImage → URL:", url);

  const res = await axiosInstance.delete(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
    },
    validateStatus: () => true,
  });

  console.log(
    "🌟 deleteRoomImage → status:",
    res.status,
    typeof res.data === "object" ? JSON.stringify(res.data, null, 2) : res.data
  );

  if (res.status < 200 || res.status >= 300) {
    const err = new Error("deleteRoomImage failed");
    err.status = res.status;
    err.data = res.data;
    console.log("❌ deleteRoomImage → error:", err.status, err.data);
    throw err;
  }

  return res.data;
};
export const deleteRoomVideo = async ({ roomId, accessToken }) => {
  if (!roomId) throw new Error("deleteRoomVideo: roomId is required");

  console.log("🗑️ deleteRoomVideo → roomId:", roomId);

  const url = `/rooms/${encodeURIComponent(roomId)}/video`;
  console.log("🗑️ deleteRoomVideo → URL:", url);

  const res = await axiosInstance.delete(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
    },
    validateStatus: () => true,
  });

  console.log(
    "🌟 deleteRoomVideo → status:",
    res.status,
    typeof res.data === "object" ? JSON.stringify(res.data, null, 2) : res.data
  );

  if (res.status < 200 || res.status >= 300) {
    const err = new Error("deleteRoomVideo failed");
    err.status = res.status;
    err.data = res.data;
    console.log("❌ deleteRoomVideo → error:", err.status, err.data);
    throw err;
  }

  return res.data;
};
