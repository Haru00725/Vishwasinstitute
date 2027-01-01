"use client";
import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import PhysicalCertificate from "@/components/PhysicalCertificate";
import { downloadLandscapeCertificatePdf } from "@/lib/pdf";
import { formatDate, getCourses, getStudentByCertId } from "@/lib/store";
import { institute } from "@/lib/data";
import type { Course, Student } from "@/lib/types";

export default function Verification() {
  const { id } = useParams<{ id: string }>();
  const [s, setS] = useState<Student | null | undefined>(undefined);
  const [courseInfo, setCourseInfo] = useState<Course | undefined>(undefined);
  const [downloading, setDownloading] = useState(false);
  const pdfRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const decoded = decodeURIComponent(id);
    Promise.all([getStudentByCertId(decoded), getCourses()]).then(([student, courses]) => {
      setS(student ?? null);
      if (student) {
        setCourseInfo(courses.find(c => c.code === student.course));
      }
    });
  }, [id]);

  if (s === undefined) return <p className="p-10 text-center">Checking certificate…</p>;
  if (s === null) {
    return (
      <main className="mx-auto max-w-md px-4 py-20 text-center">
        <p className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-red-100 text-3xl text-red-600">✕</p>
        <h1 className="mt-4 text-2xl font-bold text-red-700">Invalid / Record Not Found</h1>
        <p className="my-3">
          No certificate matches <b className="break-all">{decodeURIComponent(id)}</b>. Check the number or contact the
          institute at {institute.phone}.
        </p>
        <Link href="/verify" className="btn-navy">
          Search again
        </Link>
      </main>
    );
  }

  const ok = s.status === "completed";
  const tone = ok ? "bg-green-600" : "bg-red-600";
  const certId = s.certificateId || s.id;
  const info = [
    ["Course", courseInfo ? `${courseInfo.title} (${s.course})` : s.course],
    ["Duration", s.duration],
    ["Study period", `${formatDate(s.startDate)} – ${formatDate(s.endDate)}`],
    ["Percentage", s.percentage != null ? `${s.percentage}%` : "—"],
  ];

  async function handleDownloadEcert() {
    if (!pdfRef.current) return;
    setDownloading(true);
    try {
      const safeName = s!.name.replace(/[^a-z0-9]+/gi, "-");
      await downloadLandscapeCertificatePdf(pdfRef.current, `${certId}-${safeName}-E-Certificate.pdf`);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-md pb-10">
      <header className="bg-gradient-to-b from-[#081a44] to-[#1d4596] px-4 pb-20 pt-6 text-center text-white">
        <p className="font-semibold">{institute.name}</p>
        <span className={`mt-3 inline-block rounded-full px-4 py-1 font-bold ${tone}`}>
          {ok ? "✓ Verified E-Certificate" : "Revoked"}
        </span>
      </header>
      <div className="-mt-14 space-y-3 px-4">
        <section className="text-center">
          <img
            src={s.photo}
            alt={s.name}
            className="mx-auto h-28 w-28 rounded-full border-4 border-white object-cover shadow"
          />
          <h1 className="mt-2 text-2xl font-bold text-navy">{s.name}</h1>
          <p>
            {s.relation} {s.fatherName}
          </p>
          <p className="mt-2 text-sm">
            Certificate No. <b>{certId}</b>
            <br />
            Issued on {formatDate(s.issueDate)}
          </p>
        </section>

        <dl className="grid grid-cols-2 gap-3">
          {info.map(([k, v]) => (
            <div key={k} className="card !p-3">
              <dt className="text-xs text-slate-500">{k}</dt>
              <dd className="font-semibold">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="flex items-center justify-between rounded-xl bg-marigold p-4 text-navy">
          <span className="font-semibold">Grade achieved</span>
          <span className="text-3xl font-black">{s.grade ?? "—"}</span>
        </div>

        <div className="card flex justify-between !p-4">
          <span>Status</span>
          <span className={`rounded-full px-3 text-white ${tone}`}>{ok ? "Valid" : "Revoked"}</span>
        </div>

        {ok && (
          <button
            onClick={handleDownloadEcert}
            disabled={downloading}
            className="btn-navy w-full disabled:opacity-60"
          >
            {downloading ? "Preparing E-Certificate PDF…" : "Download E-Certificate (PDF)"}
          </button>
        )}

        <section className="card text-sm">
          <h2 className="font-bold text-navy">Authorized center</h2>
          <p className="font-semibold">{institute.name}</p>
          <p>{institute.address}</p>
          <p>
            <a href={`mailto:${institute.email}`}>{institute.email}</a>
          </p>
          <p>
            <a href={`tel:${institute.phone.replace(/ /g, "")}`}>{institute.phone}</a>
          </p>
        </section>
      </div>

      {ok && (
        <div className="pointer-events-none fixed -left-[9999px] top-0" aria-hidden="true">
          <PhysicalCertificate ref={pdfRef} student={s} courseInfo={courseInfo} />
        </div>
      )}
    </main>
  );
}
