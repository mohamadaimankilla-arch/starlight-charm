const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwXiYwQR_LUyHH7eGRCUm_mP38YP1I2kIVMHfWTld8S0cJTaanZsPWMt_EX0FAVW0ci/exec";

const SHEET_NAME = "Sheet1";

function doPost(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.getSheets()[0];
    const data = JSON.parse(e.postData.contents);

    if (data.action === "paid") {
      const targetId = String(data.orderId || "").trim();
      if (!targetId) return jsonOut({ ok: false, error: "OrderID diperlukan" });

      const lastRow = sheet.getLastRow();
      for (let row = 2; row <= lastRow; row++) {
        if (String(sheet.getRange(row, 1).getValue()).trim() === targetId) {
          sheet.getRange(row, 7).setValue("Sudah Bayar (Menunggu Semakan)");
          return jsonOut({ ok: true, updated: targetId });
        }
      }
      return jsonOut({ ok: false, error: "OrderID tidak dijumpai" });
    }

    const orderId = "SC-" + Utilities.formatDate(new Date(), "Asia/Kuala_Lumpur", "yyMMdd-HHmmss");
    const tarikh = Utilities.formatDate(new Date(), "Asia/Kuala_Lumpur", "yyyy-MM-dd HH:mm:ss");

    sheet.appendRow([
      orderId,
      tarikh,
      data.nama || "",
      data.telefon || "",
      data.barang || "",
      Number(data.jumlah || 0),
      "Menunggu Bayaran"
    ]);

    return jsonOut({ ok: true, orderId });
  } catch (err) {
    return jsonOut({ ok: false, error: err.message });
  }
}

function doGet(e) {
  try {
    const orderId = e && e.parameter && e.parameter.orderId
      ? String(e.parameter.orderId).trim()
      : "";
    if (!orderId) return jsonOut({ ok: false, error: "OrderID diperlukan" });

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.getSheets()[0];
    const lastRow = sheet.getLastRow();

    for (let row = 2; row <= lastRow; row++) {
      if (String(sheet.getRange(row, 1).getValue()).trim() === orderId) {
        const status = String(sheet.getRange(row, 7).getValue() || "Menunggu Bayaran");
        const jumlah = Number(sheet.getRange(row, 6).getValue() || 0);
        const nama = String(sheet.getRange(row, 3).getValue() || "");
        return jsonOut({ ok: true, orderId, nama, jumlah, status });
      }
    }

    return jsonOut({ ok: false, error: "OrderID tidak dijumpai" });
  } catch (err) {
    return jsonOut({ ok: false, error: err.message });
  }
}

function jsonOut(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}


