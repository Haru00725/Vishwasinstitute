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
}

/**
 * A4 Landscape (1123 x 794 px @ 96 DPI) physical certificate template
 * styled after the institute's reference certificate, with an embedded QR code
 * linking to the student's live E-Certificate.
 */
const PhysicalCertificate = forwardRef<HTMLDivElement, Props>(function PhysicalCertificate(
  { student, courseInfo, logoUrl = "/images/logo.png", borderUrl, signatureUrl = "/certificate/signature.png" },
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
          {/* Outer frame */}
          <div className="pointer-events-none absolute inset-4 border-[4px] border-[#0f4c6c]" />
          <div className="pointer-events-none absolute inset-6 border border-[#0ea5a4]/50" />

          {/* Top-left & bottom-right diagonal teal/navy ribbons */}
          <svg
            viewBox="0 0 1123 794"
            className="pointer-events-none absolute inset-0 h-full w-full"
            preserveAspectRatio="none"
          >
            <polygon points="0,0 210,0 0,210" fill="#0f294a" />
            <polygon points="0,0 165,0 0,165" fill="#0e7490" />
            <polygon points="0,0 110,0 0,110" fill="#14b8a6" />

            <polygon points="1123,794 913,794 1123,584" fill="#0f294a" />
            <polygon points="1123,794 958,794 1123,629" fill="#0e7490" />
            <polygon points="1123,794 1013,794 1123,684" fill="#14b8a6" />
          </svg>
        </>
      )}

      {/* Subtle centered watermark */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.045]">
        <div className="text-center">
          <p className="text-8xl font-black tracking-widest text-[#0f4c6c]">VI</p>
          <p className="text-lg font-bold tracking-[0.35em] text-[#0f4c6c]">VISHWAS</p>
        </div>
      </div>

      <div className="relative z-10 flex h-full flex-col justify-between px-16 py-10">
        {/* Top Header */}
        <div className="text-center">
          <div className="flex items-center justify-center gap-3">
            {logoUrl ? (
              <img src={logoUrl} alt={institute.name} crossOrigin="anonymous" className="h-14 w-14 object-contain" />
            ) : (
              <div className="grid h-12 w-12 place-items-center rounded-lg bg-[#0f294a] text-lg font-black text-[#14b8a6]">
                VI
              </div>
            )}
            <h1 className="text-3xl font-black tracking-wide text-[#0f172a] uppercase">
              {institute.name}
            </h1>
          </div>
          <p className="mt-1 text-xs font-semibold text-slate-700">
            Registered Under Ministry of MSME, Government of India · UDYAM REG. NO. {institute.udyam}
          </p>
          <p className="text-[11px] text-slate-500">{institute.address}</p>
        </div>

        {/* Middle Row: QR (Left) + Title & Name (Center) + Photo (Right) */}
        <div className="flex items-center justify-between gap-6">
          {/* Left: Certificate No & QR */}
          <div className="flex w-40 flex-col items-center text-center">
            <p className="mb-1 text-xs font-bold text-slate-700">Cert No.: {certId}</p>
            <div className="border-2 border-[#0f294a] bg-white p-1">
              {qrSrc ? (
                <img src={qrSrc} alt={`QR for ${certId}`} className="h-28 w-28" />
              ) : (
                <div className="h-28 w-28 bg-slate-100" />
              )}
            </div>
            <p className="mt-1 text-[10px] font-semibold text-[#0e7490]">Scan for E-Certificate</p>
          </div>

          {/* Center: Title + Student Name + Course Details */}
          <div className="flex-1 text-center">
            <h2 className="font-serif text-4xl font-black tracking-wide text-[#0f172a]">
              Diploma Certificate
            </h2>
            <p className="mt-1 text-sm italic text-slate-600">This Certificate is Awarded To</p>

            <div className="mx-auto mt-2 max-w-2xl border-y-2 border-slate-800 py-1.5">
              <p className="text-2xl font-extrabold tracking-wide text-[#0f294a] uppercase">
                {student.name} {student.relation} {student.fatherName}
              </p>
            </div>

            <p className="mt-2.5 text-sm italic text-slate-600">has Completed the Course of</p>
            <p className="mt-0.5 text-lg font-extrabold tracking-wide text-[#0f172a] uppercase">
              {courseDisplay}
            </p>
            <p className="mt-1 text-xs font-bold uppercase text-slate-700">
              (COURSE DURATION : {student.duration.toUpperCase()}) &nbsp;·&nbsp; (COURSE PERIOD :{" "}
              {formatDate(student.startDate).toUpperCase()} TO {formatDate(student.endDate).toUpperCase()})
            </p>

            <p className="mt-2 text-sm italic text-slate-700">
              Has passed the prescribed examination with{" "}
              <span className="font-bold not-italic text-[#0f294a]">
                Grade {student.grade ?? "—"} ({student.percentage ?? "—"}% marks)
              </span>{" "}
              at our authorised study centre
            </p>

            <div className="mx-auto mt-2 max-w-xl border-y border-slate-700 py-1">
              <p className="text-sm font-bold tracking-wider text-[#0f172a] uppercase">{institute.name}</p>
            </div>
          </div>

          {/* Right: Student Photo */}
          <div className="flex w-40 flex-col items-center">
            <div className="h-36 w-28 overflow-hidden border-2 border-slate-800 bg-slate-100 shadow-sm">
              {student.photo && (
                <img
                  src={student.photo}
                  alt={student.name}
                  crossOrigin="anonymous"
                  className="h-full w-full object-cover"
                />
              )}
            </div>
            <p className="mt-1 text-[11px] font-semibold text-slate-600">
              Issued: {formatDate(student.issueDate)}
            </p>
          </div>
        </div>

        {/* Footer: Red Seal + Verification Note + Stamp / Signature */}
        <div className="flex items-end justify-between px-4 pt-1">
          {/* Left Red Seal */}
          <div className="flex items-center gap-3">
            <div className="grid h-16 w-16 place-items-center rounded-full border-4 border-double border-red-700 bg-red-600 text-center text-[9px] font-extrabold uppercase leading-tight text-white shadow">
              <span>
                MSME
                <br />
                Verified
              </span>
            </div>
            <div className="text-left text-xs text-slate-600">
              <p className="font-semibold text-slate-800">Date of Issue</p>
              <p>{formatDate(student.issueDate)}</p>
            </div>
          </div>

          {/* Center Verification Info */}
          <div className="text-center text-xs text-slate-600">
            <p className="font-bold text-[#0f294a]">Online Certificate Verification Available</p>
            <p className="text-[11px]">Reg. No.: {institute.udyam}</p>
          </div>

          {/* Right Stamp & Signature */}
          <div className="flex items-end gap-4">
            <div className="grid h-16 w-16 place-items-center rounded-full border-2 border-[#0f294a] text-center text-[8px] font-bold uppercase leading-tight text-[#0f294a]">
              <span>
                Official
                <br />
                Stamp
              </span>
            </div>
            <div className="text-center">
              <div className="mb-1 flex h-12 items-end justify-center">
                {signatureUrl ? (
                  <img
                    src={signatureUrl}
                    alt="Authorized Signature"
                    crossOrigin="anonymous"
                    className="h-12 object-contain mix-blend-multiply contrast-150 brightness-110"
                  />
                ) : (
                  <span className="font-serif text-lg italic text-slate-400">Authorized Signatory</span>
                )}
              </div>
              <div className="w-44 border-t border-slate-700 pt-0.5 text-[11px] font-bold uppercase text-[#0f294a]">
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
