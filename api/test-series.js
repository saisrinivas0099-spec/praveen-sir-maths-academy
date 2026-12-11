const TABLE = "psma_test_series";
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
    if (missing.length) return json({ success: false, configured: false, series: [], error: "Configure Vercel variables: " + missing.join(", ") }, 503);
    try {
      if (request.method === "GET") {
        const rows = await db(TABLE + "?id=eq.1&select=payload&limit=1", env("SUPABASE_ANON_KEY"));
        const allSeries = Array.isArray(rows) && Array.isArray(rows[0]?.payload?.series) ? rows[0].payload.series : [];
        const isAdmin = (request.headers.get("x-admin-pin") || "") === env("TEST_SERIES_ADMIN_PIN");
        const series = isAdmin ? allSeries : allSeries.map(item => ({ ...item, tests: (item.tests || []).filter(test => test.status === "published") }));
        return json({ success: true, configured: true, isAdmin, series });
      }
      if (request.method === "POST") {
        if ((request.headers.get("x-admin-pin") || "") !== env("TEST_SERIES_ADMIN_PIN")) return json({ success: false, error: "Admin PIN is incorrect." }, 401);
        const body = await request.json();
        if (!Array.isArray(body.series) || body.series.length > 100) return json({ success: false, error: "Invalid test series payload." }, 400);
        if (JSON.stringify(body.series).length > 4000000) return json({ success: false, error: "Test series data exceeds 4 MB." }, 413);
        await db(TABLE + "?on_conflict=id", env("SUPABASE_SERVICE_ROLE_KEY"), {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
          body: JSON.stringify({ id: 1, payload: { series: body.series, updatedAt: new Date().toISOString() } })
        });
        return json({ success: true, saved: true });
      }
      return json({ success: false, error: "Method not allowed." }, 405);
    } catch (error) { return json({ success: false, error: error.message || "Test Series API failed." }, 500); }
  }
};