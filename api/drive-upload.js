export const maxDuration = 60;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
  });
}

export default async function handler(request) {
  if (request.method !== "POST") return json({ success: false, error: "Method not allowed." }, 405);

  const scriptUrl = process.env.GOOGLE_APPS_SCRIPT_URL;
  const accessToken = process.env.GOOGLE_APPS_SCRIPT_TOKEN;
  if (!scriptUrl || !accessToken) {
    return json({ success: false, error: "Check GOOGLE_APPS_SCRIPT_URL and GOOGLE_APPS_SCRIPT_TOKEN in Vercel." }, 503);
  }

  try {
    const input = await request.json();
    if (!input.fileBase64 || !input.fileName) return json({ success: false, error: "PDF file data and file name are required." }, 400);

    console.log("Drive upload received:", input.fileName, "base64 chars:", input.fileBase64.length);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);
    let upstream;
    try {
      upstream = await fetch(scriptUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...input, token: accessToken, mimeType: input.mimeType || "application/pdf" }),
        redirect: "follow",
        signal: controller.signal
      });
    } finally {
      clearTimeout(timer);
    }

    console.log("Apps Script response:", upstream.status, upstream.url);
    const raw = await upstream.text();
    let result;
    try {
      result = JSON.parse(raw);
    } catch {
      console.error("Apps Script non-JSON response:", raw.slice(0, 500));
      return json({ success: false, error: "Apps Script returned a non-JSON response. Check Web App access and deployment." }, 502);
    }

    if (!upstream.ok || !result.ok) {
      return json({ success: false, error: result.error || `Google upload failed (HTTP ${upstream.status}).` }, 502);
    }

    return json({ success: true, fileUrl: result.fileUrl, fileName: result.fileName, sheetRow: result.row });
  } catch (error) {
    console.error("Google Drive upload error:", error);
    const message = error.name === "AbortError"
      ? "Google Apps Script did not respond within 25 seconds. Check Apps Script Executions and Vercel environment variables."
      : (error.message || "Google Drive upload failed.");
    return json({ success: false, error: message }, 502);
  }
}
