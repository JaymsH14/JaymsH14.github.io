import { demos, handbook, questions } from "../game/models.js";

const events = new Set(["demo_start", "demo_complete", "engineer_view", "contact_click", "share_click"]);
const sources = { group: "groups", hours: "service" };
const model = "@cf/ibm-granite/granite-4.0-h-micro";

function respond(body, status, origin) {
  return new Response(body === null ? null : JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      Vary: "Origin",
    },
  });
}

async function readPayload(request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder();
  let size = 0;
  let data = "";
  while (true) {
    const chunk = await reader.read();
    if (chunk.done) break;
    size += chunk.value.byteLength;
    if (size > 512) {
      await reader.cancel();
      return null;
    }
    data += decoder.decode(chunk.value, { stream: true });
  }
  try {
    return JSON.parse(data + decoder.decode());
  } catch {
    return null;
  }
}

export class DailyBudget {
  constructor(state) {
    this.storage = state.storage;
  }

  async fetch() {
    const day = new Date().toISOString().slice(0, 10);
    const allowed = await this.storage.transaction(async transaction => {
      const previous = await transaction.get("quota");
      const count = previous?.day === day ? previous.count : 0;
      if (count >= 150) return false;
      await transaction.put("quota", { day, count: count + 1 });
      return true;
    });
    return new Response(null, { status: allowed ? 204 : 429 });
  }
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    const origin = request.headers.get("Origin") ?? "";
    const allowed = (env.ALLOWED_ORIGINS ?? "").split(",").map(item => item.trim());
    if (!origin || !allowed.includes(origin)) return new Response(null, { status: 403 });
    if (path !== "/knowledge" && path !== "/event") return respond({ error: "Unknown route." }, 404, origin);
    if (request.method === "OPTIONS") return respond(null, 204, origin);
    if (request.method !== "POST") return respond({ error: "Use POST." }, 405, origin);
    if (request.headers.get("Content-Type")?.split(";")[0] !== "application/json") {
      return respond({ error: "Expected JSON." }, 415, origin);
    }

    const input = await readPayload(request);
    if (!input || typeof input !== "object" || Array.isArray(input)) return respond({ error: "Invalid request." }, 400, origin);

    try {
      if (path === "/event") {
        if (Object.keys(input).length !== 2 || !(Object.hasOwn(demos, input.demo) || input.demo === "systems") || !events.has(input.event)) {
          return respond({ error: "Unknown analytics event." }, 400, origin);
        }
        const key = request.headers.get("CF-Connecting-IP") ?? "preview";
        if (!(await env.EVENT_LIMIT.limit({ key })).success) return respond({ error: "Try again later." }, 429, origin);
        env.METRICS.writeDataPoint({ indexes: [input.demo], blobs: [input.event], doubles: [1] });
        return respond(null, 204, origin);
      }

      const { question } = input;
      if (Object.keys(input).length !== 1 || !Object.hasOwn(questions, question)) {
        return respond({ error: "Choose one of the sample questions." }, 400, origin);
      }
      const passage = handbook[sources[question]];
      if (!passage) {
        return respond({ answer: "The sample handbook does not cover this question. Refer it to the venue team.", citation: null }, 200, origin);
      }
      const key = request.headers.get("CF-Connecting-IP") ?? "preview";
      if (!(await env.LIVE_LIMIT.limit({ key })).success) return respond({ error: "Try again later." }, 429, origin);
      const budget = env.BUDGET.get(env.BUDGET.idFromName("knowledge-daily"));
      if (!(await budget.fetch("https://internal/budget")).ok) return respond({ error: "Live sample limit reached." }, 429, origin);
      const output = await env.AI.run(model, {
        messages: [
          { role: "system", content: "Answer the sample question in one short sentence using only the supplied fictional venue policy. Do not add claims, formatting or links." },
          { role: "user", content: `Policy: ${passage.text}\nSample question: ${questions[question]}` },
        ],
        max_tokens: 85,
        temperature: 0,
      });
      if (typeof output?.response !== "string" || !output.response.trim()) throw new Error("Empty model response");
      return respond({ answer: output.response.trim().slice(0, 420), citation: passage.title }, 200, origin);
    } catch {
      return respond({ error: "The service is unavailable." }, 503, origin);
    }
  },
};
