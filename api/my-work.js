const TABLE = "psma_my_work";
function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
}
function env(name) { return (process.env[name] || "").trim(); }
function missingConfig() { return ["SUPABASE_URL", "SUPABASE_ANON_KEY", "SUPABASE_SERVICE_ROLE_KEY", "TEST_SERIES_ADMIN_PIN"].filter(k => !env(k)); }
async function db(path, key, options = {}) {
  const base = env("SUPABASE_URL").replace(/\/$/, "");
  const response = await fetch(base + "/rest/v1/" + path, {
    ...options,
    headers: { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json", ...(options.headers || {}) }
  });
  const raw = await response.text();
  let data = null;
  try { data = raw ? JSON.parse(raw) : null; } catch { data = raw; }
  if (!response.ok) throw new Error(data?.message || data?.hint || "Database request failed (" + response.status + ")");
  return data;
}
export default {
  async fetch(request) {
    const missing = missingConfig();
    if (missing.length) return json({ success: false, configured: false, tasks: [], error: "Configure Vercel variables: " + missing.join(", ") }, 503);
    if (!["GET", "POST"].includes(request.method)) return json({ success: false, error: "Method not allowed." }, 405);
    if ((request.headers.get("x-admin-pin") || "") !== env("TEST_SERIES_ADMIN_PIN")) return json({ success: false, error: "Admin PIN is incorrect." }, 401);
    try {
      if (request.method === "GET") {
        const rows = await db(TABLE + "?id=eq.1&select=tasks&limit=1", env("SUPABASE_SERVICE_ROLE_KEY"));
        const tasks = Array.isArray(rows) && Array.isArray(rows[0]?.tasks) ? rows[0].tasks : [];
        return json({ success: true, configured: true, tasks });
      }
      const body = await request.json();
      if (!Array.isArray(body.tasks) || body.tasks.length > 10000) return json({ success: false, error: "Invalid tasks payload." }, 400);
      if (JSON.stringify(body.tasks).length > 1000000) return json({ success: false, error: "Tasks data exceeds 1 MB." }, 413);
      await db(TABLE + "?on_conflict=id", env("SUPABASE_SERVICE_ROLE_KEY"), {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
        body: JSON.stringify({ id: 1, tasks: body.tasks, updated_at: new Date().toISOString() })
      });
      return json({ success: true, saved: true });
    } catch (error) {
      return json({ success: false, error: error.message || "My Work API failed." }, 500);
    }
  }
};
