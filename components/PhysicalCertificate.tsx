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
 * A4 Landscape (1123 x 794 px @ 96 DPI) physical certificate template.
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

      <div className="relative z-10 flex h-full flex-col justify-between px-16 py-7">
        {/* Top Logos: Centered Bigger Vishwas Institute Logo + Bigger MSME Logo on Right */}
        <div className="grid grid-cols-3 items-center">
          <div />
          <div className="flex justify-center">
            <img
              src={logoUrl}
              alt={institute.name}
              crossOrigin="anonymous"
              className="h-24 w-24 object-contain"
            />
          </div>
          <div className="flex justify-end pr-2">
            <img
              src={msmeUrl}
              alt="MSME"
              crossOrigin="anonymous"
              className="h-24 w-auto object-contain"
            />
          </div>
        </div>

        {/* Middle Row: QR (Left) + Vishwas Institute Heading & Diploma Content (Center) + Photo (Right) */}
        <div className="flex items-center justify-between gap-7">
          {/* Left: Certificate No & QR */}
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

          {/* Center: Vishwas Institute Title above Diploma + Student & Course Details */}
          <div className="flex-1 text-center">
            <h1 className="text-4xl font-black tracking-wide text-[#0f172a] uppercase">
              {institute.name}
            </h1>
            <p className="text-xs font-semibold text-slate-700">
              Registered Under Ministry of MSME, Government of India · REGISTRATION NO. {institute.udyam}
            </p>

            <h2 className="mt-2 text-5xl font-black tracking-wide text-[#0f172a]">
              Diploma
            </h2>
            <p className="mt-1 text-sm italic text-slate-600">This is Certificate awarded To</p>

            <div className="mx-auto mt-1.5 max-w-2xl border-y-2 border-slate-800 py-1.5">
              <p className="text-2xl font-extrabold tracking-wide text-[#0f294a] uppercase">
                {student.name} {student.relation} {student.fatherName}
              </p>
            </div>

            <p className="mt-2 text-sm italic text-slate-600">has Completed the Course of</p>
            <p className="mt-0.5 text-lg font-extrabold tracking-wide text-[#0f172a] uppercase">
              {courseDisplay}
            </p>
            <p className="mt-1 text-xs font-bold uppercase text-slate-700">
              (COURSE DURATION : {student.duration.toUpperCase()}) &nbsp;·&nbsp; (COURSE PERIOD :{" "}
              {formatDate(student.startDate).toUpperCase()} TO {formatDate(student.endDate).toUpperCase()})
              {student.batch ? ` · (SHIFT : ${student.batch.toUpperCase()})` : ""}
            </p>

            <p className="mt-1.5 text-base italic text-slate-700">
              Has passed the prescribed examination with{" "}
              <span className="font-bold not-italic text-[#0f294a]">
                Grade {student.grade ?? "—"} (with {student.percentage ?? "—"}% marks)
              </span>{" "}
              at our authorised study centre
            </p>

            <div className="mx-auto mt-1.5 max-w-xl border-y border-slate-700 py-1">
              <p className="text-xs font-bold tracking-wider text-[#0f172a] uppercase">
                {institute.name} · {institute.address}
              </p>
            </div>
          </div>

          {/* Right: Student Photo */}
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

        {/* Footer: Stamp above Date of Issue (Left) | Online Verification (Center Bottom) | Director Signature (Right) */}
        <div className="grid grid-cols-[1fr_2fr_1fr] items-end gap-4 px-4">
          {/* Left: Institute Stamp above Date of Issue */}
          <div className="flex flex-col items-center text-center text-xs text-slate-700">
            <img
              src={stampUrl}
              alt="Vishwas Institute Stamp"
              crossOrigin="anonymous"
              className="mb-1 h-24 w-24 object-contain"
            />
            <p className="font-bold text-[#0f294a]">Date of Issue: {formatDate(student.issueDate)}</p>
            <p className="font-mono text-[11px] text-slate-500">{certId}</p>
          </div>

          {/* Center Bottom: Online Verification Info */}
          <div className="pb-1 text-center text-xs text-slate-700">
            <p className="text-sm font-bold text-[#0f294a]">
              Online Certificate Verification Available on: www.vishwasinstitute.com
            </p>
            <p className="text-[11px] text-slate-500">UDYAM Reg. No.: {institute.udyam}</p>
          </div>

          {/* Right: Transparent Director Signature */}
          <div className="flex flex-col items-center text-center pr-2">
            <div className="mb-1 flex h-16 items-end justify-center">
              {signatureUrl ? (
                <img
                  src={signatureUrl}
                  alt="Director Signature"
                  crossOrigin="anonymous"
                  className="h-16 object-contain"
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
  );
});

export default PhysicalCertificate;
