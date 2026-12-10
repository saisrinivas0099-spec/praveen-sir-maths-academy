const DRIVE_FILE_NAME = "praveen-sir-maths-academy-question-bank.json";
const DRIVE_SCOPE = "https://www.googleapis.com/auth/drive";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
  });
}

function env(name) { return (process.env[name] || "").trim(); }
function cookieValue(request, name) {
  const raw = request.headers.get("cookie") || "";
  const part = raw.split(";").map(x => x.trim()).find(x => x.startsWith(name + "="));
  return part ? decodeURIComponent(part.slice(name.length + 1)) : "";
}
function b64url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function fromB64url(value) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - value.length % 4) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, c => c.charCodeAt(0));
}
async function encryptionKey() {
  const material = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(env("GOOGLE_CLIENT_SECRET") + "|PraveenSirMathsAcademy|DriveToken|v1"));
  return crypto.subtle.importKey("raw", material, "AES-GCM", false, ["encrypt", "decrypt"]);
}
async function encrypt(value) {
  const key = await encryptionKey();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(value));
  return b64url(new Uint8Array([...iv, ...new Uint8Array(cipher)]));
}
async function decrypt(value) {
  const bytes = fromB64url(value);
  const key = await encryptionKey();
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes.slice(0, 12) }, key, bytes.slice(12));
  return new TextDecoder().decode(plain);
}
function cookie(name, value, maxAge) {
  return `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}
function clearCookie(name) {
  return `${name}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
}
function redirect(url, headers = {}) {
  return new Response(null, { status: 302, headers: { Location: url, ...headers } });
}
function requiredConfig() {
  const missing = ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"].filter(k => !env(k));
  return missing;
}

async function accessToken(request) {
  const encrypted = cookieValue(request, "psma_drive_token");
  if (!encrypted) throw new Error("Google Drive is not connected. Connect your Google account first.");
  const token = JSON.parse(await decrypt(encrypted));
  if (token.access_token && token.expires_at > Date.now() + 60000) return token.access_token;
  if (!token.refresh_token) throw new Error("Google refresh token is missing. Disconnect and connect Google Drive again.");
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: env("GOOGLE_CLIENT_ID"),
      client_secret: env("GOOGLE_CLIENT_SECRET"),
      refresh_token: token.refresh_token,
      grant_type: "refresh_token"
    })
  });
  const result = await response.json();
  if (!response.ok || !result.access_token) throw new Error(result.error_description || result.error || "Could not refresh Google access.");
  const updated = { ...token, access_token: result.access_token, expires_at: Date.now() + (Number(result.expires_in) || 3600) * 1000 };
  return { accessToken: result.access_token, cookie: await encrypt(JSON.stringify(updated)) };
}

async function driveRequest(url, token, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { Authorization: `Bearer ${token}`, ...(options.headers || {}) }
  });
  const text = await response.text();
  let data = {};
  try { data = text ? JSON.parse(text) : {}; } catch { data = { raw: text }; }
  if (!response.ok) throw new Error(data.error?.message || data.error_description || `Google Drive API error (${response.status})`);
  return data;
}

async function findDataFile(token, folderId) {
  const q = `'${folderId.replace(/'/g, "\\'")}' in parents and name='${DRIVE_FILE_NAME}' and trashed=false`;
  const url = "https://www.googleapis.com/drive/v3/files?" + new URLSearchParams({
    q, fields: "files(id,name,mimeType,modifiedTime)", pageSize: "10"
  });
  const result = await driveRequest(url, token);
  return result.files?.[0] || null;
}

async function readQuestions(token, folderId) {
  const file = await findDataFile(token, folderId);
  if (!file) return { questions: [], fileId: null, updatedAt: null };
  const result = await driveRequest(`https://www.googleapis.com/drive/v3/files/${file.id}?alt=media`, token);
  return { questions: Array.isArray(result.questions) ? result.questions : [], deletedIds: Array.isArray(result.deletedIds) ? result.deletedIds : [], fileId: file.id, updatedAt: result.updatedAt || file.modifiedTime || null };
}

async function writeQuestions(token, folderId, questions, deletedIds = []) {
  const existing = await findDataFile(token, folderId);
  const metadata = { name: DRIVE_FILE_NAME, mimeType: "application/json" };
  if (!existing) metadata.parents = [folderId];
  const boundary = "psma_drive_sync_boundary";
  const payload = JSON.stringify({ schemaVersion: 1, academy: "Praveen Sir Maths Academy", updatedAt: new Date().toISOString(), questions, deletedIds }, null, 2);
  const body = [
    `--${boundary}`,
    "Content-Type: application/json; charset=UTF-8",
    "",
    JSON.stringify(metadata),
    `--${boundary}`,
    "Content-Type: application/json",
    "",
    payload,
    `--${boundary}--`
  ].join("\r\n");
  const url = existing
    ? `https://www.googleapis.com/upload/drive/v3/files/${existing.id}?uploadType=multipart`
    : "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart";
  const result = await driveRequest(url, token, {
    method: existing ? "PATCH" : "POST",
    headers: { "Content-Type": `multipart/related; boundary=${boundary}` },
    body
  });
  return { fileId: result.id || existing?.id, updatedAt: new Date().toISOString() };
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const action = url.searchParams.get("action") || "";
    const missing = requiredConfig();
    if (action !== "callback" && missing.length) {
      return json({ success: false, connected: false, error: "Google Drive setup is incomplete. Configure these Vercel Environment Variables: " + missing.join(", "), missing }, 503);
    }

    try {
      if (action === "connect") {
        const state = b64url(crypto.getRandomValues(new Uint8Array(24)));
        const redirectUri = new URL("/api/drive?action=callback", request.url).toString();
        const params = new URLSearchParams({
          client_id: env("GOOGLE_CLIENT_ID"),
          redirect_uri: redirectUri,
          response_type: "code",
          scope: DRIVE_SCOPE,
          access_type: "offline",
          prompt: "consent",
          include_granted_scopes: "true",
          state
        });
        return redirect("https://accounts.google.com/o/oauth2/v2/auth?" + params, {
          "Set-Cookie": cookie("psma_drive_state", state, 600)
        });
      }

      if (action === "callback") {
        const code = url.searchParams.get("code");
        const state = url.searchParams.get("state");
        if (!code || !state || state !== cookieValue(request, "psma_drive_state")) {
          return redirect("/?drive_error=" + encodeURIComponent("Google authorization could not be verified. Please try Connect again."), {
            "Set-Cookie": clearCookie("psma_drive_state")
          });
        }
        const redirectUri = new URL("/api/drive?action=callback", request.url).toString();
        const response = await fetch("https://oauth2.googleapis.com/token", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            code, client_id: env("GOOGLE_CLIENT_ID"), client_secret: env("GOOGLE_CLIENT_SECRET"),
            redirect_uri: redirectUri, grant_type: "authorization_code"
          })
        });
        const result = await response.json();
        if (!response.ok || !result.access_token) {
          return redirect("/?drive_error=" + encodeURIComponent(result.error_description || result.error || "Google sign-in failed."), {
            "Set-Cookie": clearCookie("psma_drive_state")
          });
        }
        const token = {
          access_token: result.access_token,
          refresh_token: result.refresh_token || "",
          expires_at: Date.now() + (Number(result.expires_in) || 3600) * 1000
        };
        if (!token.refresh_token) {
          return redirect("/?drive_error=" + encodeURIComponent("Google did not return a refresh token. Remove this app from Google Account permissions and connect again."), {
            "Set-Cookie": clearCookie("psma_drive_state")
          });
        }
        const encrypted = await encrypt(JSON.stringify(token));
        const headers = new Headers({ Location: "/?drive_connected=1" });
        headers.append("Set-Cookie", cookie("psma_drive_token", encrypted, 31536000));
        headers.append("Set-Cookie", clearCookie("psma_drive_state"));
        return new Response(null, { status: 302, headers });
      }

      if (action === "disconnect") {
        return new Response(JSON.stringify({ success: true, connected: false }), {
          headers: { "Content-Type": "application/json", "Cache-Control": "no-store", "Set-Cookie": clearCookie("psma_drive_token") }
        });
      }

      if (action === "status") {
        const connected = Boolean(cookieValue(request, "psma_drive_token"));
        return json({ success: true, connected, storage: "Google Drive", fileName: DRIVE_FILE_NAME });
      }

      if (action === "files") {
        const auth = await accessToken(request);
        const token = typeof auth === "string" ? auth : auth.accessToken;
        const folderId = env("GOOGLE_DRIVE_FOLDER_ID") || "1mKF6U-DHuEZcG2ks_7yhu-8YgDVCaWWV";
        const query = `'${folderId}' in parents and trashed=false`;
        const params = new URLSearchParams({
          q: query,
          pageSize: "100",
          orderBy: "modifiedTime desc",
          fields: "files(id,name,mimeType,size,modifiedTime,webViewLink)"
        });
        const result = await driveRequest("https://www.googleapis.com/drive/v3/files?" + params, token);
        const headers = auth.cookie ? { "Set-Cookie": cookie("psma_drive_token", auth.cookie, 31536000) } : {};
        return new Response(JSON.stringify({
          success: true,
          folderId,
          folderUrl: `https://drive.google.com/drive/folders/${folderId}`,
          files: result.files || []
        }), { headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...headers } });
      }

      if (action === "pull") {
        const auth = await accessToken(request);
        const token = typeof auth === "string" ? auth : auth.accessToken;
        const data = await readQuestions(token, (env("GOOGLE_DRIVE_FOLDER_ID") || "1mKF6U-DHuEZcG2ks_7yhu-8YgDVCaWWV"));
        const headers = auth.cookie ? { "Set-Cookie": cookie("psma_drive_token", auth.cookie, 31536000) } : {};
        return new Response(JSON.stringify({ success: true, ...data }), { headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...headers } });
      }

      if (action === "sync" && request.method === "POST") {
        const auth = await accessToken(request);
        const token = typeof auth === "string" ? auth : auth.accessToken;
        const body = await request.json();
        if (!Array.isArray(body.questions)) return json({ success: false, error: "Questions must be an array." }, 400);
        if (body.questions.length > 20000) return json({ success: false, error: "Question Bank limit exceeded (20,000)." }, 413);
        const result = await writeQuestions(token, (env("GOOGLE_DRIVE_FOLDER_ID") || "1mKF6U-DHuEZcG2ks_7yhu-8YgDVCaWWV"), body.questions, Array.isArray(body.deletedIds) ? body.deletedIds : []);
        const headers = auth.cookie ? { "Set-Cookie": cookie("psma_drive_token", auth.cookie, 31536000) } : {};
        return new Response(JSON.stringify({ success: true, ...result, totalQuestions: body.questions.length }), { headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...headers } });
      }

      return json({ success: false, error: "Unknown Google Drive action." }, 404);
    } catch (error) {
      console.error("Google Drive integration error:", error);
      return json({ success: false, error: error.message || "Google Drive request failed." }, 500);
    }
  }
};
