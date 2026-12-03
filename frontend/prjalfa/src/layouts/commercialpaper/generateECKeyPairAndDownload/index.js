import { ec as EC } from "elliptic";
import asn1 from "asn1.js";
import { Buffer } from "buffer";

const SubjectPublicKeyInfo = asn1.define("SubjectPublicKeyInfo", function () {
  this.seq().obj(
    this.key("algorithm").seq().obj(
      this.key("algorithm").objid(),
      this.key("curve").objid()
    ),
    this.key("subjectPublicKey").bitstr()
  );
});

// ASN.1 schema for PKCS8 (private key)
const PrivateKeyInfo = asn1.define("PrivateKeyInfo", function () {
  this.seq().obj(
    this.key("version").int(),
    this.key("algorithm").seq().obj(
      this.key("algorithm").objid(),
      this.key("curve").objid()
    ),
    this.key("privateKey").octstr()
  );
});

// OIDs for ECDSA secp256r1
const idEcPublicKey = [1, 2, 840, 10045, 2, 1];
const prime256v1 = [1, 2, 840, 10045, 3, 1, 7];

// utils/keys.js
function toPem(base64, header, footer) {
  // Wrap at 64 chars per line for readability
  const lines = base64.match(/.{1,64}/g).join("\n");
  return `-----BEGIN ${header}-----\n${lines}\n-----END ${footer}-----\n`;
}

function downloadFile(filename, text) {
  const blob = new Blob([text], { type: "application/octet-stream" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

function arrayBufferToBase64(buf) {
  return btoa(String.fromCharCode(...new Uint8Array(buf)));
}

export async function generateECKeyPairAndDownload(orgname) {

  if (window.crypto?.subtle) {

        // ECDSA secp256r1 (a.k.a. P-256) — what Fabric uses
        const keyPair = await crypto.subtle.generateKey(
          { name: "ECDSA", namedCurve: "P-256" },
          true,
          ["sign", "verify"]
        );

        // Export keys as DER (SPKI for public, PKCS8 for private)
        const spki = await crypto.subtle.exportKey("spki", keyPair.publicKey);
        const pkcs8 = await crypto.subtle.exportKey("pkcs8", keyPair.privateKey);

        // Convert to Base64
        const spkiB64 = btoa(String.fromCharCode(...new Uint8Array(spki)));
        const pkcs8B64 = btoa(String.fromCharCode(...new Uint8Array(pkcs8)));

        // Build PEM
        const pubPem = toPem(spkiB64, "PUBLIC KEY", "PUBLIC KEY");
        const privPem = toPem(pkcs8B64, "PRIVATE KEY", "PRIVATE KEY");

        // Download both
      //   downloadFile("ec_public_key.pem", pubPem);
        downloadFile(orgname + "_private_key.pem", privPem);

        // Return *raw* Base64 bodies (handy to send to backend/chaincode without PEM headers)
        return { publicKeyBase64: spkiB64, privateKeyBase64: pkcs8B64 };
  } else {
   // ❌ Fallback path: elliptic + asn1
    const ec = new EC("p256");
    const key = ec.genKeyPair();

    const pubKeyRaw = Buffer.from(key.getPublic(true, "array"));
    const spkiDer = SubjectPublicKeyInfo.encode(
      {
        algorithm: { algorithm: idEcPublicKey, curve: prime256v1 },
        subjectPublicKey: { unused: 0, data: pubKeyRaw },
      },
      "der"
    );

    const privKeyRaw = Buffer.from(key.getPrivate("array"));
    const pkcs8Der = PrivateKeyInfo.encode(
      {
        version: 0,
        algorithm: { algorithm: idEcPublicKey, curve: prime256v1 },
        privateKey: privKeyRaw,
      },
      "der"
    );

    const spkiB64 = arrayBufferToBase64(spkiDer);
    const pkcs8B64 = arrayBufferToBase64(pkcs8Der);

    const pubPem = toPem(spkiB64, "PUBLIC KEY", "PUBLIC KEY");
    const privPem = toPem(pkcs8B64, "PRIVATE KEY", "PRIVATE KEY");
    downloadFile("ec_private_key.pem", privPem);

    return { publicKeyBase64: spkiB64, privateKeyBase64: pkcs8B64 };
  }
}
