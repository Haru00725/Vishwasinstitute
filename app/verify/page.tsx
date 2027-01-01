"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";

export default function Verify() {
  const [id, setId] = useState("");
  const router = useRouter();
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-md px-4 py-16">
        <h1 className="text-2xl font-bold text-navy">Verify a certificate</h1>
        <p className="mb-5 mt-2 text-slate-600">Enter the certificate number printed on the certificate.</p>
        <form onSubmit={e => { e.preventDefault(); const v = id.trim().toUpperCase(); if (v) router.push(`/verification/${encodeURIComponent(v)}`); }} className="space-y-3">
          <input className="input uppercase" aria-label="Certificate number" placeholder="CERT2026001" value={id} onChange={e => setId(e.target.value)} required />
          <button className="btn-navy w-full">Verify Certificate</button>
        </form>
      </main>
    </>
  );
}
