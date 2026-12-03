import { ec as EC } from "elliptic";

// Convert raw 64-byte ECDSA signature (r||s) → DER ASN.1 format
function rawToDer(rawSig) {
    if (rawSig.length !== 64) {
        throw new Error("Invalid raw signature length, expected 64 bytes");
    }

    function trimLeadingZeros(bytes) {
        let i = 0;
        while (i < bytes.length - 1 && bytes[i] === 0) i++;
        return bytes.slice(i);
    }

    function encodeInteger(bytes) {
        bytes = trimLeadingZeros(bytes);
        if (bytes[0] & 0x80) {
            bytes = Uint8Array.from([0x00, ...bytes]);
        }
        return Uint8Array.from([0x02, bytes.length, ...bytes]);
    }

    const r = rawSig.slice(0, 32);
    const s = rawSig.slice(32);

    const rEnc = encodeInteger(r);
    const sEnc = encodeInteger(s);

    return Uint8Array.from([0x30, rEnc.length + sEnc.length, ...rEnc, ...sEnc]);
}

// Main signing function with fallback
export async function signPdfHashWithPrivateKey(pdfHash, privateKeyBase64) {
    const hashBytes = new TextEncoder().encode(pdfHash);

    // If WebCrypto available
    if (window.crypto?.subtle) {
        try {
            const keyData = Uint8Array.from(atob(privateKeyBase64), c => c.charCodeAt(0));

            const privateKey = await window.crypto.subtle.importKey(
                "pkcs8",
                keyData.buffer,
                { name: "ECDSA", namedCurve: "P-256" },
                false,
                ["sign"]
            );

            const signatureRaw = new Uint8Array(
                await window.crypto.subtle.sign(
                    { name: "ECDSA", hash: { name: "SHA-256" } },
                    privateKey,
                    hashBytes
                )
            );

            const derSig = rawToDer(signatureRaw);
            return btoa(String.fromCharCode(...derSig));
        } catch (err) {
            console.warn("WebCrypto signing failed, falling back to elliptic:", err);
        }
    }

    // Fallback: elliptic
    const ec = new EC("p256");
    const key = ec.keyFromPrivate(Uint8Array.from(atob(privateKeyBase64), c => c.charCodeAt(0)));
    const sig = key.sign(hashBytes, { canonical: true });

    // Convert r and s to 32-byte arrays
    const r = sig.r.toArrayLike(Uint8Array, "be", 32);
    const s = sig.s.toArrayLike(Uint8Array, "be", 32);
    const derSig = rawToDer(Uint8Array.from([...r, ...s]));

    return btoa(String.fromCharCode(...derSig));
}
