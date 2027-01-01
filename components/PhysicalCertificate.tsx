"use client";
import { forwardRef, useEffect, useState } from "react";
import QRCode from "qrcode";
import { institute } from "@/lib/data";
import { formatDate, getVerificationUrl } from "@/lib/store";
import type { Course, Student } from "@/lib/types";

interface Props {
  student: Student;
  courseInfo?: Course;
  /** Optional custom assets in public/certificate/ */
  logoUrl?: string;
  borderUrl?: string;
  signatureUrl?: string;
  stampUrl?: string;
  msmeUrl?: string;
}

/**
 * A4 Landscape (1123 x 794 px @ 96 DPI) physical certificate template
 * with Vishwas Institute logo, MSME logo on the right, institute stamp,
 * transparent director signature, embedded QR code, and verification URL.
 */
const PhysicalCertificate = forwardRef<HTMLDivElement, Props>(function PhysicalCertificate(
  {
    student,
    courseInfo,
    logoUrl = "/images/logo.png",
    borderUrl,
    signatureUrl = "/certificate/signature.png",
    stampUrl = "/certificate/stamp.png",
    msmeUrl = "/certificate/msme.png",
  },
  ref
) {
  const [qrSrc, setQrSrc] = useState("");
  const certId = student.certificateId || student.id;

  useEffect(() => {
    const url = getVerificationUrl(certId);
    QRCode.toDataURL(url, { width: 400, margin: 2, errorCorrectionLevel: "M" }).then(setQrSrc);
  }, [certId]);

  const courseDisplay = (courseInfo ? courseInfo.title : student.course).toUpperCase();

  return (
    <div
      ref={ref}
      style={{ width: "1123px", height: "794px" }}
      className="relative overflow-hidden bg-white text-slate-900 select-none"
    >
      {/* Custom border image slot or reference-style teal/navy geometric frame */}
      {borderUrl ? (
        <img
          src={borderUrl}
          alt=""
          crossOrigin="anonymous"
          className="pointer-events-none absolute inset-0 h-full w-full object-fill"
        />
      ) : (
        <>
          <div className="pointer-events-none absolute inset-4 border-[4px] border-[#0f4c6c]" />
          <div className="pointer-events-none absolute inset-6 border border-[#0ea5a4]/50" />

          <svg
            viewBox="0 0 1123 794"
            className="pointer-events-none absolute inset-0 h-full w-full"
            preserveAspectRatio="none"
          >
            <polygon points="0,0 220,0 0,220" fill="#0f294a" />
            <polygon points="0,0 175,0 0,175" fill="#0e7490" />
            <polygon points="0,0 120,0 0,120" fill="#14b8a6" />

            <polygon points="1123,794 903,794 1123,574" fill="#0f294a" />
            <polygon points="1123,794 948,794 1123,619" fill="#0e7490" />
            <polygon points="1123,794 1003,794 1123,674" fill="#14b8a6" />
          </svg>
        </>
      )}

      {/* Subtle centered watermark */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.045]">
        <div className="text-center">
          <p className="text-8xl font-black tracking-widest text-[#0f4c6c]">VI</p>
          <p className="text-xl font-bold tracking-[0.35em] text-[#0f4c6c]">VISHWAS</p>
        </div>
      </div>

      <div className="relative z-10 flex h-full flex-col justify-between px-16 py-9">
        {/* Top Header: Vishwas Institute Logo + Heading (Left/Center) & MSME Logo (Right) */}
        <div className="flex items-center justify-between gap-6 pl-8 pr-4">
          <div className="flex items-center gap-4">
            <img
              src={logoUrl}
              alt={institute.name}
              crossOrigin="anonymous"
              className="h-20 w-20 shrink-0 object-contain"
            />
            <div>
              <h1 className="text-4xl font-black tracking-wide text-[#0f172a] uppercase">
                {institute.name}
              </h1>
              <p className="mt-0.5 text-xs font-semibold text-slate-700">
                Registered Under Ministry of MSME, Government of India · Since 2024
              </p>
              <p className="text-xs font-bold text-[#0f294a]">
                REGISTRATION NO. {institute.udyam}
              </p>
            </div>
          </div>

          {/* Right: MSME Logo */}
          <div className="shrink-0">
            <img
              src={msmeUrl}
              alt="MSME"
              crossOrigin="anonymous"
              className="h-20 w-auto object-contain"
            />
          </div>
        </div>

        {/* Middle Row: QR (Left) + Title & Student Details (Center) + Photo (Right) */}
        <div className="flex items-center justify-between gap-7">
          {/* Left: Certificate No & Enlarged QR */}
          <div className="flex w-44 flex-col items-center text-center">
            <p className="mb-1.5 text-xs font-bold text-slate-700">Cert No.: {certId}</p>
            <div className="border-2 border-[#0f294a] bg-white p-1.5">
              {qrSrc ? (
                <img src={qrSrc} alt={`QR for ${certId}`} className="h-32 w-32" />
              ) : (
                <div className="h-32 w-32 bg-slate-100" />
              )}
            </div>
            <p className="mt-1.5 text-[11px] font-semibold text-[#0e7490]">Scan for E-Certificate</p>
          </div>

          {/* Center: Title + Student Name + Course Details */}
          <div className="flex-1 text-center">
            <h2 className="text-5xl font-black tracking-wide text-[#0f172a]">
              Diploma
            </h2>
            <p className="mt-1 text-sm italic text-slate-600">This is Certificate awarded To</p>

            <div className="mx-auto mt-2 max-w-2xl border-y-2 border-slate-800 py-2">
              <p className="text-2xl font-extrabold tracking-wide text-[#0f294a] uppercase">
                {student.name} {student.relation} {student.fatherName}
              </p>
            </div>

            <p className="mt-2.5 text-sm italic text-slate-600">has Completed the Course of</p>
            <p className="mt-0.5 text-lg font-extrabold tracking-wide text-[#0f172a] uppercase">
              {courseDisplay}
            </p>
            <p className="mt-1.5 text-xs font-bold uppercase text-slate-700">
              (COURSE DURATION : {student.duration.toUpperCase()}) &nbsp;·&nbsp; (COURSE PERIOD :{" "}
              {formatDate(student.startDate).toUpperCase()} TO {formatDate(student.endDate).toUpperCase()})
              {student.batch ? ` · (SHIFT : ${student.batch.toUpperCase()})` : ""}
            </p>

            <p className="mt-2 text-base italic text-slate-700">
              Has passed the prescribed examination with{" "}
              <span className="font-bold not-italic text-[#0f294a]">
                Grade {student.grade ?? "—"} (with {student.percentage ?? "—"}% marks)
              </span>{" "}
              at our authorised study centre
            </p>

            <div className="mx-auto mt-2 max-w-xl border-y border-slate-700 py-1.5">
              <p className="text-xs font-bold tracking-wider text-[#0f172a] uppercase">
                {institute.name} · {institute.address}
              </p>
            </div>
          </div>

          {/* Right: Enlarged Student Photo */}
          <div className="flex w-44 flex-col items-center">
            <div className="h-44 w-36 overflow-hidden border-2 border-slate-800 bg-slate-100 shadow-sm">
              {student.photo && (
                <img
                  src={student.photo}
                  alt={student.name}
                  crossOrigin="anonymous"
                  className="h-full w-full object-cover"
                />
              )}
            </div>
            <p className="mt-1.5 text-xs font-semibold text-slate-600">
              Issued: {formatDate(student.issueDate)}
            </p>
          </div>
        </div>

        {/* Footer: Issue Date + Verification URL + Institute Stamp & Director Signature */}
        <div className="flex items-end justify-between px-4 pt-1">
          {/* Left: Date of Issue */}
          <div className="text-left text-xs text-slate-700">
            <p className="font-bold text-[#0f294a]">Date of Issue</p>
            <p className="font-semibold">{formatDate(student.issueDate)}</p>
            <p className="mt-0.5 font-mono text-[11px] text-slate-500">{certId}</p>
          </div>

          {/* Center: Online Verification Info */}
          <div className="text-center text-xs text-slate-700">
            <p className="text-sm font-bold text-[#0f294a]">
              Online Certificate Verification Available on: www.vishwasinstitute.com
            </p>
            <p className="text-[11px] text-slate-500">UDYAM Reg. No.: {institute.udyam}</p>
          </div>

          {/* Right: Institute Stamp & Transparent Director Signature */}
          <div className="flex items-end gap-5 pr-4">
            <img
              src={stampUrl}
              alt="Vishwas Institute Stamp"
              crossOrigin="anonymous"
              className="h-24 w-24 object-contain"
            />
            <div className="text-center">
              <div className="mb-1 flex h-14 items-end justify-center">
                {signatureUrl ? (
                  <img
                    src={signatureUrl}
                    alt="Director Signature"
                    crossOrigin="anonymous"
                    className="h-14 object-contain"
                  />
                ) : (
                  <span className="text-sm italic text-slate-400">Director Signatory</span>
                )}
              </div>
              <div className="w-48 border-t border-slate-700 pt-1 text-xs font-bold uppercase text-[#0f294a]">
                Director / Signatory
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

export default PhysicalCertificate;
