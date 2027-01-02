"use client";
import { forwardRef, useEffect, useState } from "react";
import QRCode from "qrcode";
import { courses as defaultCourses, institute } from "@/lib/data";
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

  const resolvedCourse = courseInfo ?? defaultCourses.find(c => c.code === student.course);
  const courseCodeDisplay = (resolvedCourse?.code || student.course).toUpperCase();
  const courseDisplay = (resolvedCourse ? resolvedCourse.title : student.course).toUpperCase();
  const durationDisplay = (resolvedCourse?.duration || student.duration).toUpperCase();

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
            <polygon points="0,0 180,0 0,180" fill="#0f294a" />
            <polygon points="0,0 140,0 0,140" fill="#0e7490" />
            <polygon points="0,0 95,0 0,95" fill="#14b8a6" />

            <polygon points="1123,794 1023,794 1123,694" fill="#0f294a" />
            <polygon points="1123,794 1050,794 1123,721" fill="#0e7490" />
            <polygon points="1123,794 1078,794 1123,749" fill="#14b8a6" />
          </svg>
        </>
      )}

      {/* Subtle centered watermark */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.04]">
        <div className="text-center">
          <p className="text-9xl font-black tracking-widest text-[#0f4c6c]">VI</p>
          <p className="text-2xl font-bold tracking-[0.35em] text-[#0f4c6c]">VISHWAS</p>
        </div>
      </div>

      <div className="relative z-10 flex h-full flex-col justify-between px-12 pb-7 pt-6">
        {/* Top Row: Centered Vishwas Institute Logo + Larger VISHWAS INSTITUTE + MSME Logo on Right */}
        <div className="relative flex flex-col items-center">
          <img
            src={logoUrl}
            alt={institute.name}
            crossOrigin="anonymous"
            className="h-24 w-24 object-contain"
          />
          <h1 className="mt-1 text-[40px] font-black leading-none tracking-wider text-[#0f172a] uppercase">
            {institute.name}
          </h1>
          <p className="mt-1 text-xs font-semibold leading-tight text-slate-700">
            Registered Under Ministry of MSME, Government of India · REGISTRATION NO. {institute.udyam}
          </p>
          <img
            src={msmeUrl}
            alt="MSME"
            crossOrigin="anonymous"
            className="absolute right-4 top-0 h-24 w-auto object-contain"
          />
        </div>

        {/* Middle Row: QR (Left) + Certificate Content (Center) + Photo (Right) */}
        <div className="flex items-center justify-between gap-5">
          {/* Left: Certificate No & QR */}
          <div className="flex w-44 shrink-0 flex-col items-center text-center">
            <p className="mb-1.5 text-sm font-bold leading-tight text-slate-800">Cert No.: {certId}</p>
            <div className="border-2 border-[#0f294a] bg-white p-1.5">
              {qrSrc ? (
                <img src={qrSrc} alt={`QR for ${certId}`} className="h-32 w-32" />
              ) : (
                <div className="h-32 w-32 bg-slate-100" />
              )}
            </div>
            <p className="mt-1.5 text-xs font-semibold leading-tight text-slate-700">
              Scan for E-Certificate
            </p>
          </div>

          {/* Center: Blackletter Certificate + Course + Student & Course Details */}
          <div className="min-w-0 flex-1 px-2 text-center">
            <h2
              style={{ fontFamily: "var(--font-blackletter), Georgia, serif" }}
              className="text-6xl leading-none tracking-wide text-[#0f172a]"
            >
              Certificate
            </h2>
            <p className="mt-1.5 text-lg font-extrabold tracking-widest text-[#0f172a] uppercase">
              {courseCodeDisplay}
            </p>
            <p className="mt-1.5 text-sm italic leading-normal text-slate-600">
              This Certificate is awarded to
            </p>

            <div className="mx-auto my-2 h-[2px] w-full max-w-2xl bg-slate-800" />
            <p className="py-0.5 text-2xl font-extrabold leading-normal tracking-wide text-[#0f294a] uppercase">
              {student.name} {student.relation} {student.fatherName}
            </p>
            <div className="mx-auto my-2 h-[2px] w-full max-w-2xl bg-slate-800" />

            <p className="mt-1.5 text-sm italic leading-normal text-slate-600">
              has Completed the Course of
            </p>
            <p className="mt-0.5 text-xl font-extrabold leading-snug tracking-wide text-[#0f172a] uppercase">
              {courseDisplay}
            </p>
            <p className="mt-1.5 text-[13px] font-bold leading-snug uppercase text-slate-800">
              (COURSE DURATION : {durationDisplay}) · (COURSE PERIOD :{" "}
              {formatDate(student.startDate).toUpperCase()} TO {formatDate(student.endDate).toUpperCase()})
              {student.batch ? ` · (SHIFT : ${student.batch.toUpperCase()})` : ""}
            </p>

            <p className="mt-1.5 text-base italic leading-snug text-slate-700">
              Has passed the prescribed examination with{" "}
              <span className="font-bold not-italic text-[#0f294a]">
                Grade {student.grade ?? "—"} (with {student.percentage ?? "—"}% marks)
              </span>{" "}
              at our authorised study centre
            </p>

            <div className="mx-auto my-2 h-[1.5px] w-full max-w-2xl bg-slate-700" />
            <p className="text-[13px] font-bold leading-snug tracking-wide text-[#0f172a] uppercase">
              {institute.name} · {institute.address}
            </p>
            <div className="mx-auto mt-2 h-[1.5px] w-full max-w-2xl bg-slate-700" />
          </div>

          {/* Right: Student Photo */}
          <div className="flex w-44 shrink-0 flex-col items-center">
            <div className="h-44 w-36 overflow-hidden border-2 border-slate-800 bg-slate-100">
              {student.photo && (
                <img
                  src={student.photo}
                  alt={student.name}
                  crossOrigin="anonymous"
                  className="h-full w-full object-cover"
                />
              )}
            </div>
            <p className="mt-1.5 text-xs font-semibold leading-tight text-slate-600">
              Issued: {formatDate(student.issueDate)}
            </p>
          </div>
        </div>

        {/* Footer: Stamp above Date of Issue (Left) | Online Verification (Center) | Director Signature (Right) */}
        <div className="flex items-end justify-between gap-4 px-2">
          {/* Left: Institute Stamp above Date of Issue */}
          <div className="flex w-48 shrink-0 flex-col items-center text-center text-xs text-slate-700">
            <img
              src={stampUrl}
              alt="Vishwas Institute Stamp"
              crossOrigin="anonymous"
              className="mb-1 h-20 w-20 object-contain"
            />
            <p className="font-bold leading-normal text-[#0f294a]">
              Date of Issue: {formatDate(student.issueDate)}
            </p>
            <p className="font-mono text-[11px] leading-normal text-slate-500">{certId}</p>
          </div>

          {/* Center Bottom: Online Verification Info */}
          <div className="flex-1 pb-1 text-center text-xs text-slate-700">
            <p className="text-sm font-bold leading-normal text-[#0f294a]">
              Online Certificate Verification Available on: www.vishwasinstitute.com
            </p>
            <p className="text-[11px] leading-normal text-slate-500">
              UDYAM Reg. No.: {institute.udyam}
            </p>
          </div>

          {/* Right: Transparent Director Signature */}
          <div className="flex w-52 shrink-0 flex-col items-center pr-6 text-center">
            <div className="mb-1 flex h-14 items-end justify-center">
              {signatureUrl ? (
                <img
                  src={signatureUrl}
                  alt="Director Signature"
                  crossOrigin="anonymous"
                  className="h-14 object-contain"
                />
              ) : (
                <span className="text-sm italic text-slate-400">Director</span>
              )}
            </div>
            <div className="w-44 border-t border-slate-700 bg-white pt-1 text-xs font-bold leading-normal uppercase text-[#0f294a]">
              Director
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

export default PhysicalCertificate;
