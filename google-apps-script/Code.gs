const CONFIG = {
  DRIVE_FOLDER_ID: "1mKF6U-DHuEZcG2ks_7yhu-8YgDVCaWWV",
  SPREADSHEET_ID: "1NHzEiPo3F_sOGJUmggT9o7I_0k4c7sBe",
  SHEET_NAME: "DPP TRACKER",
  ACCESS_TOKEN: "REPLACE_WITH_A_LONG_RANDOM_SECRET"
};

const HEADERS = [
  "Date", "Exam", "Chapter / Topic", "Difficulty",
  "Questions", "PDF Link", "QC Status"
];

function doGet() {
  return json_({ ok: true, service: "Praveen Sir Maths Academy DPP Bridge", status: "ready" });
}

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    if (!body.token || body.token !== CONFIG.ACCESS_TOKEN ||
        CONFIG.ACCESS_TOKEN === "REPLACE_WITH_A_LONG_RANDOM_SECRET") {
      return json_({ ok: false, error: "Unauthorized. Configure the access token." });
    }

    const fileName = safeName_(body.fileName || "DPP.pdf");
    const mimeType = body.mimeType || "application/pdf";
    const base64 = String(body.fileBase64 || "");
    if (!base64) throw new Error("PDF file data is missing.");
    if (base64.length > 18 * 1024 * 1024) throw new Error("PDF is too large for this upload route.");

    const bytes = Utilities.base64Decode(base64);
    const blob = Utilities.newBlob(bytes, mimeType, fileName);
    const folder = DriveApp.getFolderById(CONFIG.DRIVE_FOLDER_ID);
    const file = folder.createFile(blob);
    const pdfUrl = file.getUrl();

    const spreadsheet = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
    let sheet = spreadsheet.getSheetByName(CONFIG.SHEET_NAME);
    if (!sheet) sheet = spreadsheet.insertSheet(CONFIG.SHEET_NAME);

    if (sheet.getLastRow() === 0) {
      sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
      sheet.setFrozenRows(1);
      sheet.getRange(1, 1, 1, HEADERS.length)
        .setBackground("#102B50").setFontColor("#FFFFFF").setFontWeight("bold");
    }

    sheet.appendRow([
      body.date || new Date(),
      body.exam || "",
      body.chapterTopic || "",
      body.difficulty || "",
      Number(body.questions || 0),
      pdfUrl,
      body.qcStatus || "Passed"
    ]);

    return json_({ ok: true, fileUrl: pdfUrl, fileName: fileName, row: sheet.getLastRow() });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  }
}

function safeName_(name) {
  return String(name).replace(/[\\/:*?"<>|]/g, "-").slice(0, 150) || "DPP.pdf";
}

function json_(value) {
  return ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}
