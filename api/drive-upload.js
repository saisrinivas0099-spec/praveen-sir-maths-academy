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

async function readJson(response) {
  const raw = await response.text();
  try {
    return JSON.parse(raw);
  } catch {
    throw new Error(
      "Google Apps Script returned an unreadable response. Check the Web App deployment and execution logs."
    );
  }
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

    // Apps Script ContentService redirects its response to googleusercontent.com.
    // Do not let fetch automatically follow the 302: it can turn this POST into
    // a GET to the original script URL, invoking doGet instead of doPost.
    const postResponse = await fetch(scriptUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...input,
        token: accessToken,
        mimeType: input.mimeType || "application/pdf"
      }),
      redirect: "manual",
      signal: AbortSignal.timeout(50000)
    });

    let response = postResponse;

    if (postResponse.status >= 300 && postResponse.status < 400) {
      const location = postResponse.headers.get("location");
      if (!location) {
        throw new Error("Google Apps Script redirected the upload but did not provide a response location.");
      }

      response = await fetch(new URL(location, scriptUrl), {
        method: "GET",
        redirect: "follow",
        signal: AbortSignal.timeout(20000)
      });
    }

    const result = await readJson(response);

    if (!response.ok || !result.ok) {
      return json({
        success: false,
        error: result.error || `Google upload failed (HTTP ${response.status}).`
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
    const message = error.name === "TimeoutError" || error.name === "AbortError"
      ? "Google upload timed out. Check Apps Script Executions and try a smaller PDF."
      : (error.message || "Google Drive upload failed.");

    return json({ success: false, error: message }, 500);
  }
}
