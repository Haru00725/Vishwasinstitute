"use client";
import { useEffect, useState } from "react";
import QRCode from "qrcode";

export default function QrCard({ id }: { id: string }) {
  const [src, setSrc] = useState("");
  const [url, setUrl] = useState("");
  useEffect(() => {
    const u = `${process.env.NEXT_PUBLIC_SITE_URL || location.origin}/verification/${id}`;
    setUrl(u);
    QRCode.toDataURL(u, { width: 900, margin: 4, errorCorrectionLevel: "M" }).then(setSrc);
  }, [id]);
  if (!src) return null;
  return (
    <div className="card text-center">
      <img src={src} alt={`QR code for ${id}`} className="mx-auto w-48" />
      <p className="font-bold text-navy">{id}</p>
      <p className="mb-3 break-all text-xs text-slate-500">{url}</p>
      <a className="btn-navy" href={src} download={`${id}-QR.png`}>Download QR (PNG)</a>
    </div>
  );
}
