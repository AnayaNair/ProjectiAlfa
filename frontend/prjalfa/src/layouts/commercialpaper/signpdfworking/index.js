import React, { useState, useEffect } from "react";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { saveAs } from "file-saver";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import MDBox from "components/MDBox";
import pdfUrl from "../docs/3.0_CP_Subscription_Agreement.pdf";
import MDButton from "components/MDButton";

export default function SignPdfWorking() {
  const BLKCHAIN_URL = configData.blockchainUrl;
  const [cpId, setCPId] = useState(0);
  const today = new Date();
  const formatted =
    String(today.getDate()).padStart(2, "0") +
    "/" +
    String(today.getMonth() + 1).padStart(2, "0") +
    "/" +
    today.getFullYear();
  const [pdfFile, setPdfFile] = useState();
  const [signatureText, setSignatureText] = useState("");
  const [loading, setLoading] = useState(false);
  const [pdfHash, setPdfHash] = useState("");
  const firstline = formatted + "  Special Frame";
  const secondline = " Valero Energies";
  const thirdline = " Special Frame";
  const address = " opp full bank, near that street, valero, US";
  const country = " United States";
  const rate = " 12.3";
  const maturitydate = " 24/12/2026";


  // helper: convert arrayBuffer -> hex string
  function arrayBufferToHex(buffer) {
    const bytes = new Uint8Array(buffer);
    return Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }

  // compute SHA-256 hex of given ArrayBuffer
  async function computePdfHash(arrayBuffer) {
    const digest = await crypto.subtle.digest("SHA-256", arrayBuffer);
    return arrayBufferToHex(digest);
  }

  // Sign PDF locally in browser, compute hash of original, then upload signed PDF + metadata
  const signPdf = async () => {
    if (!pdfFile) {
      alert("Please select a PDF first");
      return;
    }

    setLoading(true);

    try {
      // Read original file bytes and compute hash BEFORE modifying the PDF
      const originalArrayBuffer = await pdfFile.arrayBuffer();
      const originalHashHex = await computePdfHash(originalArrayBuffer);
      setPdfHash(originalHashHex);

      // Load PDF and stamp fields (your existing stamping logic)
      const pdfDoc = await PDFDocument.load(originalArrayBuffer);

      const pages = pdfDoc.getPages();
      const firstPage = pages[0];
      const secondPage = pages[1];
      const FifthPage = pages[4];

      const { width, height } = firstPage.getSize();
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const size = 10;
      const color = rgb(0, 0, 1);
      

      firstPage.drawText(firstline, { x: 80, y: 655, size: size, font, color: color });
      firstPage.drawText(secondline, { x: 80, y: 610, size: size, font, color: color });
      firstPage.drawText(thirdline, { x: 100, y: 520, size: size, font, color: color });
      firstPage.drawText(secondline, { x: 240, y: 395, size: size, font, color: color });
      firstPage.drawText(address, { x: 80, y: 363, size: size, font, color: color });
      firstPage.drawText(country, { x: 80, y: 333, size: size, font, color: color });

      if (secondPage) {
        secondPage.drawText(rate, { x: 219, y: 433, size: size, font, color: color });
        secondPage.drawText(maturitydate, { x: 210, y: 173, size: size, font, color: color });
      }

      if (FifthPage) {
        FifthPage.drawText(thirdline, { x: 100, y: 350, size: size, font, color: color });
        FifthPage.drawText(formatted, { x: 100, y: 335, size: size, font, color: color });
        FifthPage.drawText(secondline, { x: 100, y: 276, size: size, font, color: color });
        FifthPage.drawText(formatted, { x: 100, y: 261, size: size, font, color: color });
      }

    

      const signedPdfBytes = await pdfDoc.save();

      // Save locally for immediate user download
      const signedBlob = new Blob([signedPdfBytes], { type: "application/pdf" });
      saveAs(signedBlob, "signed_document.pdf");

      // Prepare form data to send to backend
      const formData = new FormData();
      formData.append("file", new Blob([signedPdfBytes], { type: "application/pdf" }), "signed_document.pdf");
      formData.append("signature", signatureText || "");
      formData.append("pdfHash", originalHashHex); // include original PDF hash
      formData.append("agreementId", `AG-${Date.now()}`);
      formData.append("cpid", cpId);

      // POST to your FastAPI endpoint
      
      var url = BLKCHAIN_URL + "save-pdf"
      const resp = await fetch(url, {
        method: "POST",
        body: formData,        
      });
      

      if (!resp.ok) {
        const txt = await resp.text();
        throw new Error(`Upload failed: ${resp.status} ${txt}`);
      }

      const json = await resp.json();
      console.log("Backend response:", json);

      alert("PDF signed, saved and uploaded successfully!");
    } catch (err) {
      console.error(err);
      alert("Error signing or uploading the PDF: " + err.message);
    } finally {
      setLoading(false);
    }
  };

    useEffect(() => {
    fetch(pdfUrl)
      .then((res) => res.blob())
      .then((blob) => {
        const file = new File([blob], "3.0_CP_Subscription_Agreement.pdf", {
          type: "application/pdf",
        });
        setPdfFile(file);
      });
  }, []);

  return (
   
        <div >
   
              <MDButton variant="gradient" color="info"
                  onClick={signPdf} disabled={loading || !pdfFile}>
                   {loading ? "Signing..." : "Sign PDF"}
              </MDButton>
         
        </div>
   
  );
}
