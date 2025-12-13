// utils/tokenDebug.js
export const decodeJwt = (t) => {
  try {
    const payload = t.split(".")[1];
    const json = Buffer.from(payload.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8");
    return JSON.parse(json);
  } catch {
    return null;
  }
};

export const debugToken = (label, token) => {
  const p = decodeJwt(token);
  if (!p) return console.log(`🧩 ${label}: invalid JWT`);
  const now = Math.floor(Date.now() / 1000);
  console.log(`🧩 ${label} sub=${p.sub} iss=${p.iss} aud=${p.aud} role=${p.role}`);
  console.log(`⏱ exp=${p.exp} (now=${now}) → expired?`, p.exp <= now);
};
