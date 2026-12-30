export default {
 async fetch(request, env) {
  const allowedOrigin = "https://stephanbakirov-code.github.io";
  const cors = {
   "Access-Control-Allow-Origin": allowedOrigin,
   "Access-Control-Allow-Methods": "POST, OPTIONS",
   "Access-Control-Allow-Headers": "Content-Type",
   "Vary": "Origin"
  };

  if (request.method === "OPTIONS")
   return new Response(null, {status: 204, headers: cors});

  const u = new URL(request.url);

  if (u.pathname === "/" && request.method === "GET")
   return new Response("INVINCIBLE AI backend is running.", {headers: cors});

  if (u.pathname !== "/api/chat" || request.method !== "POST")
   return new Response("Not found", {status: 404, headers: cors});

  try {
   const b = await request.json();
   const msgs = Array.isArray(b.messages) ? b.messages : [];

   if (!msgs.length)
    return Response.json({error: "messages is required"}, {status: 400, headers: cors});

   const messages = msgs
    .filter(m => m && ["user", "assistant", "system"].includes(m.role) && typeof m.content === "string")
    .slice(-20)
    .map(m => ({role: m.role, content: m.content.slice(0, 12000)}));

   const model = typeof b.model === "string" && b.model.startsWith("@cf/")
    ? b.model
    : "@cf/meta/llama-3.1-8b-instruct";

   const result = await env.AI.run(model, {messages, max_tokens: 900});

   return Response.json(
    {answer: result?.response || "Модель не вернула ответ."},
    {headers: {...cors, "Cache-Control": "no-store"}}
   );
  } catch(e) {
   return Response.json(
    {error: "AI request failed", detail: String(e?.message || e)},
    {status: 500, headers: cors}
   );
  }
 }
};
