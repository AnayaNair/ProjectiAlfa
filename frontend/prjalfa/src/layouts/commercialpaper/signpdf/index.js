import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { Buffer } from "buffer";
import configData from "config/config.js"
window.Buffer = Buffer;
// Convert ArrayBuffer → hex
function arrayBufferToHex(buffer) {
  const bytes = new Uint8Array(buffer);
  return Array.from(bytes).map(b => b.toString(16).padStart(2, "0")).join("");
}

// Compute SHA-256 hash with fallback
async function computePdfHash(arrayBuffer) {  
   if (window.crypto?.subtle) {
    // ✅ Preferred: Browser WebCrypto API
    const digest = await window.crypto.subtle.digest("SHA-256", arrayBuffer);
    return arrayBufferToHex(digest);
  } else {
    // 🔁 Fallback: crypto-browserify for browsers without Web Crypto
    const crypto = await import("crypto-browserify");
    const hash = crypto.createHash("sha256")
      .update(Buffer.from(arrayBuffer))
      .digest("hex");
    return hash;
  }
}

/**
 * Signs and uploads PDF
 * @param {File} pdfFile
 * @param {Object} metadata
 * @param {Function} progressCb - (message, step, totalSteps) => {}
 */
export async function SignPdf(pdfFile, metadata = {}, progressCb = () => {}) {
  const SERVER_URL = configData.serverUrl;
  const BLKCHAIN_URL = configData.blockchainUrl;
  if (!pdfFile) throw new Error("PDF file not provided");

  const today = new Date();
  const formatted =
    String(today.getDate()).padStart(2, "0") +
    "/" +
    String(today.getMonth() + 1).padStart(2, "0") +
    "/" +
    today.getFullYear();

  const totalSteps = 4;
  let step = 0;

  // Step 1 → Compute hash
  
  progressCb("Computing hash of original PDF...", ++step, totalSteps);
  const originalArrayBuffer = await pdfFile.arrayBuffer();
  const originalHashHex = await computePdfHash(originalArrayBuffer);

  // Step 2 → Stamp metadata
  
  progressCb("Stamping metadata into PDF...", ++step, totalSteps);
  const pdfDoc = await PDFDocument.load(originalArrayBuffer);
  const pages = pdfDoc.getPages();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const color = rgb(0, 0, 1);
  const size = 10;

  const {
    firstline = "Default Line 1",
    secondline = "Default Line 2",
    thirdline = "Default Line 3",
    address = "Address",
    country = "Country",
    rate = "Rate",
    maturitydate = "Maturity Date",
    cpId = "cpId",
  } = metadata;
  console.log("inside pdf");

  if (pages[0]) {
    pages[0].drawText(firstline, { x: 80, y: 655, size, font, color });
    pages[0].drawText(secondline, { x: 80, y: 610, size, font, color });
    pages[0].drawText(thirdline, { x: 100, y: 520, size, font, color });
    pages[0].drawText(secondline, { x: 240, y: 395, size, font, color });
    pages[0].drawText(address, { x: 80, y: 363, size, font, color });
    pages[0].drawText(country, { x: 80, y: 333, size, font, color });
  }

  if (pages[1]) {
    pages[1].drawText(rate, { x: 219, y: 433, size, font, color });
    pages[1].drawText(maturitydate, { x: 210, y: 173, size, font, color });
  }

  if (pages[4]) {
    pages[4].drawText(thirdline, { x: 100, y: 350, size, font, color });
    pages[4].drawText(formatted, { x: 100, y: 335, size, font, color });
    pages[4].drawText(secondline, { x: 100, y: 276, size, font, color });
    pages[4].drawText(formatted, { x: 100, y: 261, size, font, color });
  }

  // Step 3 → Save signed PDF
  
  progressCb("Saving signed PDF...", ++step, totalSteps);
  const signedPdfBytes = await pdfDoc.save();
  const signedBlob = new Blob([signedPdfBytes], { type: "application/pdf" });

  // Step 4 → Upload to backend
  progressCb("Uploading signed PDF to backend...", ++step, totalSteps);
  const formData = new FormData();
  formData.append("file", signedBlob, "signed_document.pdf");
  formData.append("pdfHash", originalHashHex);
  formData.append("cpid", metadata.cpId || "0");
  
  // try {
    
  //   var url = BLKCHAIN_URL +  "save_pdf"
  //   const resp = await fetch(url, {
  //     method: "POST",
  //     body: formData,
  //   });

  //   if (!resp.ok) throw new Error(`Server error ${resp.status}`);

  //   await resp.json();
  //   progressCb("✅ Signed PDF saved successfully!", totalSteps, totalSteps);
  // } catch (err) {
  //   progressCb("❌ Upload failed: " + err.message, totalSteps, totalSteps);
  // }

  return { signedBlob, pdfHash: originalHashHex };
}
