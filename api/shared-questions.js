const ROOM_CODE = /^[A-HJ-NP-Z2-9]{8}$/;
const QUESTION_TYPES = new Set(["사실 질문", "추론 질문", "적용 질문", "심화 질문"]);
const requestWindow = new Map();

function send(res, status, payload) {
  res.status(status).setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  return res.json(payload);
}

function validRoom(value) {
  return typeof value === "string" && ROOM_CODE.test(value);
}

function checkRateLimit(req) {
  const now = Date.now();
  const address = String(req.headers["x-forwarded-for"] || "unknown").split(",")[0].trim();
  const recent = (requestWindow.get(address) || []).filter(time => now - time < 60_000);
  if (recent.length >= 60) return false;
  recent.push(now);
  requestWindow.set(address, recent);
  return true;
}

async function supabaseRequest(path, options = {}) {
  const baseUrl = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  const apiKey = secretKey || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!baseUrl || !apiKey) throw new Error("SHARED_STORAGE_NOT_CONFIGURED");
  return fetch(`${baseUrl}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: apiKey,
      ...(secretKey ? {} : { Authorization: `Bearer ${apiKey}` }),
      "Content-Type": "application/json",
      ...options.headers,
    },
  });
}

export default async function handler(req, res) {
  if (!["GET", "POST"].includes(req.method)) {
    res.setHeader("Allow", "GET, POST");
    return send(res, 405, { error: "GET 또는 POST 요청만 지원합니다." });
  }
  if (!checkRateLimit(req)) return send(res, 429, { error: "요청이 많아요. 잠시 후 다시 시도해 주세요." });

  const room = req.method === "GET" ? req.query?.room : req.body?.room;
  if (!validRoom(room)) return send(res, 400, { error: "모임 코드는 영문 대문자와 숫자 8자리여야 합니다." });

  try {
    if (req.method === "GET") {
      const query = new URLSearchParams({
        room_code: `eq.${room}`,
        select: "id,question,question_type,created_at",
        order: "created_at.desc",
        limit: "100",
      });
      const response = await supabaseRequest(`shared_questions?${query}`);
      if (!response.ok) {
        const details = await response.text();
        console.error("Shared questions storage rejected GET", response.status, details.slice(0, 500));
        throw new Error("SHARED_STORAGE_REQUEST_FAILED");
      }
      return send(res, 200, { items: await response.json() });
    }

    const question = typeof req.body?.question === "string" ? req.body.question.trim() : "";
    const type = req.body?.type;
    if (!question) return send(res, 400, { error: "질문을 입력해 주세요." });
    if (question.length > 500) return send(res, 413, { error: "질문은 500자 이내로 입력해 주세요." });
    if (!QUESTION_TYPES.has(type)) return send(res, 400, { error: "질문 유형이 올바르지 않습니다." });

    const response = await supabaseRequest("shared_questions", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({ room_code: room, question, question_type: type }),
    });
    if (!response.ok) {
      const details = await response.text();
      console.error("Shared questions storage rejected POST", response.status, details.slice(0, 500));
      throw new Error("SHARED_STORAGE_REQUEST_FAILED");
    }
    return send(res, 201, { ok: true });
  } catch (error) {
    if (error.message === "SHARED_STORAGE_NOT_CONFIGURED") {
      return send(res, 503, { error: "공유 저장소가 아직 설정되지 않았어요." });
    }
    console.error("Shared questions API failed", error.message || "unknown");
    return send(res, 502, { error: "공유 질문 저장소에 연결하지 못했어요." });
  }
}
