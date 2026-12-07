export const maxDuration = 60;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

export default async function handler(request) {
  if (request.method !== "POST") {
    return json({ success: false, error: "Method not allowed." }, 405);
  }

  const scriptUrl = process.env.GOOGLE_APPS_SCRIPT_URL;
  const accessToken = process.env.GOOGLE_APPS_SCRIPT_TOKEN;

  if (!scriptUrl || !accessToken) {
    return json({
      success: false,
      error: "Google Drive integration is not configured. Add GOOGLE_APPS_SCRIPT_URL and GOOGLE_APPS_SCRIPT_TOKEN in Vercel."
    }, 503);
  }

  try {
    const input = await request.json();
    if (!input.fileBase64 || !input.fileName) {
      return json({ success: false, error: "PDF file data and file name are required." }, 400);
    }

    const upstream = await fetch(scriptUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...input,
        token: accessToken,
        mimeType: input.mimeType || "application/pdf"
      }),
      redirect: "follow"
    });

    const raw = await upstream.text();
    let result;
    try {
      result = JSON.parse(raw);
    } catch {
      throw new Error("Google Apps Script returned an unreadable response. Check that the Web App is deployed and accessible.");
    }

    if (!upstream.ok || !result.ok) {
      return json({
        success: false,
        error: result.error || `Google upload failed (HTTP ${upstream.status}).`
      }, 502);
    }

    return json({
      success: true,
      fileUrl: result.fileUrl,
      fileName: result.fileName,
      sheetRow: result.row
    });
  } catch (error) {
    console.error("Google Drive upload error:", error);
    return json({
      success: false,
      error: error.message || "Google Drive upload failed."
    }, 500);
  }
}
