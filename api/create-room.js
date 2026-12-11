import { randomBytes, timingSafeEqual } from "node:crypto";

const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const requests = new Map();

function send(res, status, payload) {
  res.status(status).setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  return res.json(payload);
}

function authorized(req) {
  const expected = process.env.ROOM_ADMIN_KEY;
  const provided = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!expected || !provided) return false;
  const expectedBytes = Buffer.from(expected);
  const providedBytes = Buffer.from(provided);
  return expectedBytes.length === providedBytes.length && timingSafeEqual(expectedBytes, providedBytes);
}

function underRateLimit(req) {
  const now = Date.now();
  const address = String(req.headers["x-forwarded-for"] || "unknown").split(",")[0].trim();
  const recent = (requests.get(address) || []).filter(time => now - time < 60_000);
  if (recent.length >= 10) return false;
  recent.push(now);
  requests.set(address, recent);
  return true;
}

export default function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return send(res, 405, { error: "POST 요청만 지원합니다." });
  }
  if (!process.env.ROOM_ADMIN_KEY) {
    return send(res, 503, { error: "관리자 비밀번호가 아직 설정되지 않았어요." });
  }
  if (!underRateLimit(req)) return send(res, 429, { error: "요청이 많아요. 잠시 후 다시 시도해 주세요." });
  if (!authorized(req)) return send(res, 401, { error: "관리자 비밀번호가 올바르지 않습니다." });

  const bytes = randomBytes(8);
  const code = Array.from(bytes, byte => alphabet[byte & 31]).join("");
  return send(res, 201, { code });
}
