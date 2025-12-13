import AsyncStorage from "@react-native-async-storage/async-storage";
import { getAccessToken } from "./authService";

export const BASE_URL = "http://168.231.121.48:8002";

const authHeader = async () => {
    const token =
        (typeof getAccessToken === "function" ? await getAccessToken() : null) ||
        (await AsyncStorage.getItem("access_token"));
    return token ? { Authorization: `Bearer ${token}` } : {};
};

const fileNameFromUri = (uri) => {
    try {
        const p = uri.split("?")[0];
        return p.substring(p.lastIndexOf("/") + 1) || "upload.jpg";
    } catch { return "upload.jpg"; }
};

const mimeFromName = (name) => {
    const low = (name || "").toLowerCase();
    if (low.endsWith(".png")) return "image/png";
    if (low.endsWith(".jpg") || low.endsWith(".jpeg")) return "image/jpeg";
    if (low.endsWith(".webp")) return "image/webp";
    if (low.endsWith(".pdf")) return "application/pdf";
    return "image/jpeg";
};

export const computeVerification = (p) => {
    const buckets = {
        name: !!(p?.name && p.name.trim().length > 1),
        email: !!p?.email,
        phone: !!p?.phone,
        budget: Number(p?.budgetMin) > 0 && Number(p?.budgetMax) > 0 && p.budgetMax >= p.budgetMin,
        city: !!p?.city,
        amenities: Array.isArray(p?.prefs) && p.prefs.length > 0,
        documents: (!!p?.docs?.aadhaarFront || !!p?.docs?.aadhaarBack) && !!p?.docs?.pan,
    };
    const total = Object.keys(buckets).length;
    const got = Object.values(buckets).filter(Boolean).length;
    return Math.max(0, Math.min(1, got / total));
};

export async function getMyProfile(existing = {}, { debug = false } = {}) {
    const url = `${BASE_URL}/users/me`;
    const shouldLog = true;
    try {
        const headers = { accept: "application/json", ...(await authHeader()) };
        tlog("GET", url, maskHeaders(headers));
        const res = await fetch(url, { headers });
        tlog("GET /users/me -> status", res.status);

        if (!res.ok) {
            const text = await res.text().catch(() => "(no body)");
            tlog("GET /users/me ERROR:", res.status, text);
            if (res.status === 401) return { __unauthorized: true };
            return null;
        }

        const data = await res.json();
        tlog("GET /users/me JSON:", data);

        const imgAuth = await authHeader();
        const mapped = {
            ...existing,
            name: `${(data?.first_name || "").trim()} ${(data?.last_name || "").trim()}`.trim() || existing?.name || "Tenant",
            email: data?.email || existing?.email || "",
            phone: data?.phone || existing?.phone || "",
            avatar: data?.profile_image_url ? `${BASE_URL}${data.profile_image_url}` : existing?.avatar || "",
            budgetMin: existing?.budgetMin ?? 750,
            budgetMax: existing?.budgetMax ?? 1000,
            city: existing?.city ?? "London",
            prefs: Array.isArray(existing?.prefs) ? existing.prefs : ["Ensuite", "Gym", "Laundry"],
            docs: {
                aadhaarFront: data?.aadhar_front_key
                    ? { uri: `${BASE_URL}/public/${encodeURIComponent(data.aadhar_front_key)}`, headers: imgAuth }
                    : null,
                aadhaarBack: data?.aadhar_back_key
                    ? { uri: `${BASE_URL}/public/${encodeURIComponent(data.aadhar_back_key)}`, headers: imgAuth }
                    : null,
                pan: data?.pan_doc_key
                    ? { uri: `${BASE_URL}/public/${encodeURIComponent(data.pan_doc_key)}`, headers: imgAuth }
                    : null,
            },
        };
        mapped.verified = computeVerification(mapped);
        tlog("Mapped profile:", mapped);
        return mapped;
    } catch (err) {
        tlog("EXCEPTION getMyProfile:", err?.message || err);
        return null;
    }
}

export async function uploadAvatar(localUri) {
    const tokenHeaders = await authHeader();
    const name = fileNameFromUri(localUri);
    const type = mimeFromName(name);

    const fd = new FormData();
    fd.append("file", { uri: localUri, name, type });

    const res = await fetch(`${BASE_URL}/users/me/avatar`, {
        method: "POST",
        headers: {
            ...tokenHeaders,
            accept: "application/json",
        },
        body: fd,
    });

    if (!res.ok) {
        const txt = await res.text().catch(() => "");
        throw new Error(`Avatar upload failed (${res.status}): ${txt}`);
    }

    const json = await res.json();
    return { url: `${BASE_URL}${json?.profile_image_url}` };
}


export async function uploadUserDoc(kind, localUri) {
    const tokenHeaders = await authHeader();
    const name = fileNameFromUri(localUri);
    const type = mimeFromName(name);

    const fd = new FormData();
    let endpoint = "";
    let field = "file";

    if (kind === "pan") {
        endpoint = `${BASE_URL}/users/me/docs/pan`;
        fd.append(field, { uri: localUri, name, type });
    } else if (kind === "aadhaarFront" || kind === "aadhaarBack") {
        const side = kind === "aadhaarFront" ? "front" : "back";
        endpoint = `${BASE_URL}/users/me/docs/aadhaar?side=${encodeURIComponent(side)}`;
        fd.append("side", side);
        field = "files";
        fd.append(field, { uri: localUri, name, type });
    } else {
        throw new Error("Unknown doc kind");
    }

    const res = await fetch(endpoint, {
        method: "POST",
        headers: { ...tokenHeaders, accept: "application/json" },
        body: fd,
    });

    if (!res.ok) {
        const txt = await res.text().catch(() => "");
        throw new Error(`Upload failed (${res.status}): ${txt}`);
    }

    const json = await res.json().catch(() => ({}));
    const imgAuth = await authHeader();

    if (kind === "pan") {
        const key = json?.pan_doc_key;
        if (!key) {
            const prof = await getMyProfile({}, { debug: false });
            return prof?.docs?.pan?.uri ? { url: { uri: prof.docs.pan.uri, headers: imgAuth } } : { url: null };
        }
        return { url: { uri: `${BASE_URL}/public/${encodeURIComponent(key)}`, headers: imgAuth } };
    }

    const keyF = json?.aadhar_front_key || null;
    const keyB = json?.aadhar_back_key || null;

    if (kind === "aadhaarFront") {
        if (keyF) return { url: { uri: `${BASE_URL}/public/${encodeURIComponent(keyF)}`, headers: imgAuth }, side: "front" };
        const prof = await getMyProfile({}, { debug: false });
        return prof?.docs?.aadhaarFront?.uri
            ? { url: { uri: prof.docs.aadhaarFront.uri, headers: imgAuth }, side: "front" }
            : { url: null, side: "front" };
    }

    if (kind === "aadhaarBack") {
        if (keyB) return { url: { uri: `${BASE_URL}/public/${encodeURIComponent(keyB)}`, headers: imgAuth }, side: "back" };
        const prof = await getMyProfile({}, { debug: false });
        return prof?.docs?.aadhaarBack?.uri
            ? { url: { uri: prof.docs.aadhaarBack.uri, headers: imgAuth }, side: "back" }
            : { url: null, side: "back" };
    }

    throw new Error("Unhandled kind");
}

export async function deleteUserDoc(kind) {
    const headers = { ...(await authHeader()), accept: "application/json" };
    let endpoint = "";

    if (kind === "pan") {
        endpoint = `${BASE_URL}/users/me/docs/pan`;
    } else if (kind === "aadhaarFront" || kind === "aadhaarBack") {
        const side = kind === "aadhaarFront" ? "front" : "back";
        endpoint = `${BASE_URL}/users/me/docs/aadhaar?side=${encodeURIComponent(side)}`;
    } else if (kind === "aadhaar") {
        endpoint = `${BASE_URL}/users/me/docs/aadhaar`;
    } else {
        throw new Error("Unknown doc kind");
    }

    tlog("DELETE", kind, "->", endpoint, maskHeaders(headers));
    const res = await fetch(endpoint, { method: "DELETE", headers });

    if (!res.ok) {
        const txt = await res.text().catch(() => "");
        tlog("DELETE ERROR", res.status, txt);
        throw new Error(`Delete failed (${res.status}): ${txt}`);
    }
    await res.json().catch(() => null);
    return true;
}









const tlog = (...a) => console.log("[TenantService]", ...a);
const maskHeaders = (h = {}) => {
    const c = { ...h };
    if (c.Authorization) c.Authorization = c.Authorization.slice(0, 20) + "...(masked)";
    return c;
};
