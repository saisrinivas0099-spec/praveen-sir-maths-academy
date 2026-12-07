export const maxDuration = 15;

function json(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

// Safe diagnostic: never returns the Apps Script URL or secret.
export default async function handler(request) {
  if (request.method !== "GET") {
    return json({ ok: false, error: "Use GET for this diagnostic." }, 405);
  }

  const scriptUrl = process.env.GOOGLE_APPS_SCRIPT_URL;
  const token = process.env.GOOGLE_APPS_SCRIPT_TOKEN;

  const report = {
    ok: false,
    checks: {
      scriptUrlConfigured: Boolean(scriptUrl),
      tokenConfigured: Boolean(token),
      appsScriptReachable: false,
      appsScriptReady: false
    }
  };

  if (!scriptUrl || !token) {
    return json({
      ...report,
      error: "Missing Vercel environment variable. Set GOOGLE_APPS_SCRIPT_URL and GOOGLE_APPS_SCRIPT_TOKEN for Production, then redeploy."
    }, 503);
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(scriptUrl, {
      method: "GET",
      redirect: "follow",
      cache: "no-store",
      signal: controller.signal
    });

    const body = await response.text();
    report.checks.appsScriptReachable = response.ok;
    let payload = null;
    try {
      payload = JSON.parse(body);
    } catch {
      // Do not expose HTML/login pages or potentially sensitive response bodies.
    }

    report.checks.appsScriptReady = Boolean(
      response.ok &&
      payload &&
      payload.ok === true &&
      payload.status === "ready"
    );
    report.ok = report.checks.scriptUrlConfigured &&
      report.checks.tokenConfigured &&
      report.checks.appsScriptReady;
    report.appsScriptHttpStatus = response.status;
    report.appsScriptResponseType = payload ? "json" : "non-json";
    report.appsScriptService = payload && typeof payload.service === "string"
      ? payload.service
      : undefined;

    return json(report, report.ok ? 200 : 502);
  } catch (error) {
    report.error = error.name === "AbortError"
      ? "Apps Script GET health check timed out after 10 seconds."
      : "Could not reach Apps Script from the Vercel function.";
    return json(report, 502);
  } finally {
    clearTimeout(timer);
  }
}
