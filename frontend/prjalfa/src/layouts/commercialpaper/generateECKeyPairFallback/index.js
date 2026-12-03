import { ec as EC } from "elliptic";
import * as asn1 from "asn1.js";

// ASN.1 structures
const SubjectPublicKeyInfo = asn1.define("SubjectPublicKeyInfo", function () {
  this.seq().obj(
    this.key("algorithm").seq().obj(
      this.key("algorithm").objid(),
      this.key("curve").objid()
    ),
    this.key("subjectPublicKey").bitstr()
  );
});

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

// EC OIDs
const idEcPublicKey = [1, 2, 840, 10045, 2, 1];
const prime256v1 = [1, 2, 840, 10045, 3, 1, 7];

// helper: arrayBuffer → base64
function arrayBufferToBase64(buf) {
  return btoa(String.fromCharCode(...new Uint8Array(buf)));
}

// fallback generator
export function generateECKeyPairFallback() {
  const ec = new EC("p256");
  const key = ec.genKeyPair();

  // --- Public Key (SPKI DER) ---
  const pubKeyRaw = key.getPublic(true, "array"); // compressed
  const spkiDer = SubjectPublicKeyInfo.encode(
    {
      algorithm: { algorithm: idEcPublicKey, curve: prime256v1 },
      subjectPublicKey: { unused: 0, data: Buffer.from(pubKeyRaw) },
    },
    "der"
  );

  // --- Private Key (PKCS8 DER) ---
  const pkcs8Der = PrivateKeyInfo.encode(
    {
      version: 0,
      algorithm: { algorithm: idEcPublicKey, curve: prime256v1 },
      privateKey: Buffer.from(key.getPrivate("array")),
    },
    "der"
  );

  return {
    publicKeyBase64: arrayBufferToBase64(spkiDer),
    privateKeyBase64: arrayBufferToBase64(pkcs8Der),
  };
}
