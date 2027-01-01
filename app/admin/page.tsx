"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import QrCard from "@/components/QrCard";
import PhysicalCertificate from "@/components/PhysicalCertificate";
import { downloadLandscapeCertificatePdf } from "@/lib/pdf";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import {
  completeStudentCourse,
  dismissAdmissionRequest,
  enrollFromRequest,
  enrollStudent,
  formatDate,
  getAdmissionRequests,
  getCourses,
  getStudents,
  setCertificateStatus,
  uploadStudentPhoto,
} from "@/lib/store";
import type { AdmissionRequest, Course, Student, StudentStatus } from "@/lib/types";

const DEMO_PIN = "1234";
const DURATION_OPTIONS = ["3 Months", "6 Months"] as const;
const gradeFor = (p: number) => (p >= 85 ? "A+" : p >= 75 ? "A" : p >= 60 ? "B" : p >= 45 ? "C" : "D");

function computeEndDate(startDate: string, duration: string): string {
  const match = duration.match(/\d+/);
  const months = match ? Number(match[0]) : 3;
  const d = new Date(startDate + "T00:00:00");
  d.setMonth(d.getMonth() + months);
  return d.toLocaleDateString("en-CA");
}

const STATUS_BADGE: Record<StudentStatus, string> = {
  enrolled: "bg-blue-100 text-blue-800",
  completed: "bg-green-100 text-green-800",
  revoked: "bg-red-100 text-red-800",
};

export default function Admin() {
  const [auth, setAuth] = useState(false);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pin, setPin] = useState("");
  const [authError, setAuthError] = useState("");

  const [courses, setCourses] = useState<Course[]>([]);
  const [list, setList] = useState<Student[]>([]);
  const [requests, setRequests] = useState<AdmissionRequest[]>([]);
  const [enrollingReqId, setEnrollingReqId] = useState("");
  const [activeTab, setActiveTab] = useState<"requests" | "students" | "enroll">("students");
  const [courseFilter, setCourseFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | StudentStatus>("ALL");
  const [search, setSearch] = useState("");

  // Enroll form state
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [course, setCourse] = useState("DCA");
  const [duration, setDuration] = useState("6 Months");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  // Selected QR & Completion modal state
  const [selectedQrId, setSelectedQrId] = useState("");
  const [completingStudent, setCompletingStudent] = useState<Student | null>(null);
  const [endDate, setEndDate] = useState("");
  const [issueDate, setIssueDate] = useState(() => new Date().toLocaleDateString("en-CA"));
  const [percentage, setPercentage] = useState("80");
  const [grade, setGrade] = useState("A");
  const [completeError, setCompleteError] = useState("");

  // PDF generation & preview state
  const [pdfTarget, setPdfTarget] = useState<Student | null>(null);
  const [previewStudent, setPreviewStudent] = useState<Student | null>(null);
  const [downloadingId, setDownloadingId] = useState("");
  const pdfRef = useRef<HTMLDivElement>(null);
  const previewPdfRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sb = getSupabase();
    if (!sb) {
      setAuthLoading(false);
      return;
    }
    sb.auth.getSession().then(({ data }) => {
      setAuth(Boolean(data.session));
      setAuthLoading(false);
    });
    const { data: sub } = sb.auth.onAuthStateChange((_event, session) => {
      setAuth(Boolean(session));
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function refreshData() {
    const [cList, sList, rList] = await Promise.all([getCourses(), getStudents(), getAdmissionRequests()]);
    setCourses(cList);
    setList(sList);
    setRequests(rList);
    if (cList.length > 0 && !cList.some(c => c.code === course)) {
      setCourse(cList[0].code);
      setDuration(cList[0].duration === "3 Months" ? "3 Months" : "6 Months");
    }
  }

  useEffect(() => {
    if (auth) {
      refreshData().catch(err => setFormError(err.message));
    }
  }, [auth]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    const sb = getSupabase();
    if (sb) {
      const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
      if (error) setAuthError(error.message);
      return;
    }
    if (pin === DEMO_PIN) {
      setAuth(true);
    } else {
      setAuthError("Wrong PIN.");
    }
  }

  async function handleSignOut() {
    const sb = getSupabase();
    if (sb) await sb.auth.signOut();
    setAuth(false);
  }

  async function handleEnroll(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError("");
    const form = e.currentTarget;
    const f = Object.fromEntries(new FormData(form)) as Record<string, string>;
    if (!photoFile) return setFormError("Please choose a student photo.");

    setSaving(true);
    try {
      const photoUrl = await uploadStudentPhoto(photoFile);
      await enrollStudent({
        name: f.name.trim(),
        relation: f.relation as Student["relation"],
        fatherName: f.fatherName.trim(),
        photo: photoUrl,
        course,
        duration: duration.trim(),
        batch: f.batch?.trim() || "",
        phone: f.phone?.trim() || "",
        startDate: f.startDate,
      });
      await refreshData();
      setPhotoFile(null);
      setPhotoPreview("");
      form.reset();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not save student.");
    } finally {
      setSaving(false);
    }
  }

  async function handleCompleteCourse(e: React.FormEvent) {
    e.preventDefault();
    if (!completingStudent) return;
    setCompleteError("");
    if (!endDate || endDate <= completingStudent.startDate) {
      return setCompleteError("End date must be after the start date.");
    }
    const pct = Number(percentage);
    if (Number.isNaN(pct) || pct < 0 || pct > 100) {
      return setCompleteError("Percentage must be between 0 and 100.");
    }
    try {
      const updated = await completeStudentCourse(completingStudent.id, {
        endDate,
        issueDate,
        percentage: pct,
        grade,
      });
      await refreshData();
      if (updated.certificateId) setSelectedQrId(updated.certificateId);
      setCompletingStudent(null);
    } catch (err) {
      setCompleteError(err instanceof Error ? err.message : "Could not complete course.");
    }
  }

  async function handleStatusToggle(student: Student, next: "completed" | "revoked") {
    await setCertificateStatus(student.id, next);
    await refreshData();
  }

  async function handleEnrollRequest(req: AdmissionRequest) {
    setEnrollingReqId(req.id);
    try {
      await enrollFromRequest(req);
      await refreshData();
    } finally {
      setEnrollingReqId("");
    }
  }

  async function handleDismissRequest(id: string) {
    await dismissAdmissionRequest(id);
    await refreshData();
  }

  async function handleDownloadPdf(student: Student) {
    if (!student.certificateId) return;
    setDownloadingId(student.id);
    setPdfTarget(student);
    await new Promise(r => setTimeout(r, 350));
    try {
      if (pdfRef.current) {
        const safeName = student.name.replace(/[^a-z0-9]+/gi, "-");
        await downloadLandscapeCertificatePdf(pdfRef.current, `${student.certificateId}-${safeName}.pdf`);
      }
    } finally {
      setDownloadingId("");
      setPdfTarget(null);
    }
  }

  const courseCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: list.length };
    for (const s of list) {
      counts[s.course] = (counts[s.course] || 0) + 1;
    }
    return counts;
  }, [list]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return list.filter(s => {
      if (courseFilter !== "ALL" && s.course !== courseFilter) return false;
      if (statusFilter !== "ALL" && s.status !== statusFilter) return false;
      if (q) {
        const hay = `${s.name} ${s.fatherName} ${s.certificateId ?? ""} ${s.course} ${s.batch ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [list, courseFilter, statusFilter, search]);

  if (authLoading) {
    return (
      <>
        <Navbar />
        <p className="p-16 text-center text-slate-500">Checking session…</p>
      </>
    );
  }

  if (!auth) {
    return (
      <>
        <Navbar />
        <form className="mx-auto max-w-xs space-y-3 px-4 py-16" onSubmit={handleLogin}>
          <h1 className="text-2xl font-bold text-navy">Staff login</h1>
          {isSupabaseConfigured ? (
            <>
              <input
                type="email"
                className="input"
                placeholder="Staff email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
              <input
                type="password"
                className="input"
                placeholder="Password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            </>
          ) : (
            <>
              <p className="rounded bg-amber-50 p-2 text-xs text-amber-800">
                Local Demo Mode (add Supabase keys in <code>.env.local</code> for cloud DB &amp; auth).
              </p>
              <input
                type="password"
                className="input"
                aria-label="PIN"
                placeholder="Demo PIN: 1234"
                value={pin}
                onChange={e => setPin(e.target.value)}
              />
            </>
          )}
          <button className="btn-navy w-full">Log in</button>
          {authError && <p className="text-sm text-red-600">{authError}</p>}
        </form>
      </>
    );
  }

  const pdfCourseInfo = pdfTarget ? courses.find(c => c.code === pdfTarget.course) : undefined;

  return (
    <>
      <Navbar />
      <main className="wrap space-y-8 py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/images/logo.png"
              alt="Vishwas Institute"
              className="h-12 w-12 rounded-full bg-white object-contain p-0.5 ring-1 ring-[#dcebe3]"
            />
            <div>
              <h1 className="text-xl font-bold text-navy sm:text-2xl">Admin Dashboard</h1>
              <p className="text-xs text-slate-500 sm:text-sm">
                Manage candidate requests, enrolled students, and certificates.
              </p>
            </div>
          </div>
          <button onClick={handleSignOut} className="min-h-[40px] rounded-md border border-slate-300 px-4 py-1.5 text-sm font-medium hover:bg-slate-100">
            Sign out
          </button>
        </div>

        {/* Section Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          <button
            onClick={() => setActiveTab("students")}
            className={`rounded-md px-4 py-2 text-sm font-semibold transition-colors ${
              activeTab === "students" ? "bg-navy text-white" : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            Students by Course ({list.length})
          </button>
          <button
            onClick={() => setActiveTab("requests")}
            className={`flex items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition-colors ${
              activeTab === "requests" ? "bg-navy text-white" : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            <span>Candidate Requests</span>
            <span className="rounded bg-marigold px-2 py-0.5 text-xs font-bold text-navy">
              {requests.filter(r => r.status === "pending").length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab("enroll")}
            className={`rounded-md px-4 py-2 text-sm font-semibold transition-colors ${
              activeTab === "enroll" ? "bg-navy text-white" : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            + Enroll New Student
          </button>
        </div>

        {/* Enroll Student Section */}
        {activeTab === "enroll" && (
        <div className="grid items-start gap-6 md:grid-cols-[2fr_1fr]">
          <form onSubmit={handleEnroll} className="card grid gap-3 sm:grid-cols-2">
            <h2 className="text-xl font-bold text-navy sm:col-span-2">Enroll New Student</h2>
            <label className="text-sm font-medium">
              Student name
              <input name="name" className="input mt-1" required />
            </label>
            <label className="text-sm font-medium">
              Father’s name
              <input name="fatherName" className="input mt-1" required />
            </label>
            <label className="text-sm font-medium">
              Relation
              <select name="relation" className="input mt-1">
                <option>S/O</option>
                <option>D/O</option>
              </select>
            </label>
            <label className="text-sm font-medium">
              Student photo
              <input
                type="file"
                accept="image/*"
                className="input mt-1"
                onChange={e => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setPhotoFile(file);
                  setPhotoPreview(URL.createObjectURL(file));
                  setFormError("");
                }}
              />
            </label>
            {photoPreview && (
              <img src={photoPreview} alt="Preview" className="h-20 w-20 rounded-full object-cover sm:col-span-2" />
            )}
            <label className="text-sm font-medium">
              Course
              <select
                className="input mt-1"
                value={course}
                onChange={e => {
                  setCourse(e.target.value);
                  const found = courses.find(c => c.code === e.target.value);
                  if (found) setDuration(found.duration === "3 Months" ? "3 Months" : "6 Months");
                }}
              >
                {courses.map(c => (
                  <option key={c.code} value={c.code}>
                    {c.code} — {c.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium">
              Duration
              <select className="input mt-1" value={duration} onChange={e => setDuration(e.target.value)}>
                {DURATION_OPTIONS.map(d => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium">
              Shift / Batch
              <select name="batch" className="input mt-1" defaultValue="Morning">
                <option value="Morning">Morning</option>
                <option value="Afternoon">Afternoon</option>
              </select>
            </label>
            <label className="text-sm font-medium">
              Start date
              <input type="date" name="startDate" className="input mt-1" required />
            </label>
            <label className="text-sm font-medium sm:col-span-2">
              Phone (optional)
              <input name="phone" type="tel" className="input mt-1" placeholder="+91 ..." />
            </label>
            {formError && (
              <p className="text-sm text-red-600 sm:col-span-2" role="alert">
                {formError}
              </p>
            )}
            <button disabled={saving} className="btn-gold sm:col-span-2 disabled:opacity-60">
              {saving ? "Saving…" : "Enroll Student"}
            </button>
          </form>

          {selectedQrId ? (
            <QrCard id={selectedQrId} />
          ) : (
            <div className="card text-sm text-slate-600">
              <p className="font-semibold text-navy">QR &amp; Certificate Actions</p>
              <p className="mt-1">
                Enroll students in a course first. Once they finish the course, click{" "}
                <b>Complete &amp; Issue</b> in the Students tab to generate their Certificate ID, E-Certificate QR, and
                printable Landscape PDF.
              </p>
            </div>
          )}
        </div>
        )}

        {/* Candidate Requests Section */}
        {activeTab === "requests" && (
        <section className="card space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-navy">Candidate Requests</h2>
              <span className="rounded-full bg-marigold px-2.5 py-0.5 text-xs font-bold text-navy">
                {requests.filter(r => r.status === "pending").length} Pending
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Candidates who applied from the website. Click <b>Enroll</b> after confirming with the student.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full whitespace-nowrap text-left text-sm">
              <thead>
                <tr className="border-b text-xs uppercase text-slate-500">
                  <th className="p-2">Name</th>
                  <th className="p-2">Course</th>
                  <th className="p-2">Duration</th>
                  <th className="p-2">Age</th>
                  <th className="p-2">Phone</th>
                  <th className="p-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.filter(r => r.status === "pending").length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-4 text-center text-slate-500">
                      No pending admission requests.
                    </td>
                  </tr>
                ) : (
                  requests
                    .filter(r => r.status === "pending")
                    .map(r => (
                      <tr key={r.id} className="border-t">
                        <td className="p-2">
                          <div className="flex items-center gap-2.5">
                            {r.photo && (
                              <img src={r.photo} alt={r.name} className="h-8 w-8 rounded-full object-cover" />
                            )}
                            <div>
                              <p className="font-semibold text-navy">{r.name}</p>
                              {r.fatherName && (
                                <p className="text-xs text-slate-500">
                                  {r.relation} {r.fatherName}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="p-2">{r.course}</td>
                        <td className="p-2">{r.duration} · {r.batch || "Morning"}</td>
                        <td className="p-2">{r.age}</td>
                        <td className="p-2">
                          <a href={`tel:${r.phone}`} className="text-blue-700 hover:underline">
                            {r.phone}
                          </a>
                        </td>
                        <td className="space-x-2 p-2">
                          <button
                            onClick={() => handleEnrollRequest(r)}
                            disabled={enrollingReqId === r.id}
                            className="btn-gold !px-3 !py-1 text-xs disabled:opacity-50"
                          >
                            {enrollingReqId === r.id ? "Enrolling…" : "Enroll"}
                          </button>
                          <button
                            onClick={() => handleDismissRequest(r.id)}
                            className="rounded border border-slate-300 px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-100"
                          >
                            Dismiss
                          </button>
                        </td>
                      </tr>
                    ))
                )}
              </tbody>
            </table>
          </div>
        </section>
        )}

        {/* Course-wise Student Listing */}
        {activeTab === "students" && (
        <section className="card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-navy">Students by Course</h2>
            <div className="flex flex-wrap gap-2">
              <input
                type="search"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search name or CERT ID…"
                className="rounded-md border border-slate-300 px-3 py-1.5 text-sm"
              />
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value as "ALL" | StudentStatus)}
                className="rounded-md border border-slate-300 px-3 py-1.5 text-sm"
              >
                <option value="ALL">All Statuses</option>
                <option value="enrolled">Enrolled</option>
                <option value="completed">Completed</option>
                <option value="revoked">Revoked</option>
              </select>
            </div>
          </div>

          {/* Course Filter Tabs */}
          <div className="flex flex-wrap gap-2 border-b pb-3">
            <button
              onClick={() => setCourseFilter("ALL")}
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                courseFilter === "ALL" ? "bg-navy text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              All Courses ({courseCounts.ALL || 0})
            </button>
            {courses.map(c => (
              <button
                key={c.code}
                onClick={() => setCourseFilter(c.code)}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  courseFilter === c.code ? "bg-navy text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {c.code} ({courseCounts[c.code] || 0})
              </button>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full whitespace-nowrap text-left text-sm">
              <thead>
                <tr className="border-b text-xs uppercase text-slate-500">
                  <th className="p-2">Student</th>
                  <th className="p-2">Course / Batch</th>
                  <th className="p-2">Start Date</th>
                  <th className="p-2">Status</th>
                  <th className="p-2">Certificate</th>
                  <th className="p-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-slate-500">
                      No students match the selected course or filter.
                    </td>
                  </tr>
                ) : (
                  filtered.map(s => (
                    <tr key={s.id} className="border-t">
                      <td className="p-2">
                        <div className="flex items-center gap-2.5">
                          <img src={s.photo} alt={s.name} className="h-9 w-9 rounded-full object-cover" />
                          <div>
                            <p className="font-semibold text-navy">{s.name}</p>
                            <p className="text-xs text-slate-500">
                              {s.relation} {s.fatherName}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="p-2">
                        <p className="font-medium">{s.course}</p>
                        <p className="text-xs text-slate-500">{s.batch || s.duration}</p>
                      </td>
                      <td className="p-2 text-slate-600">{formatDate(s.startDate)}</td>
                      <td className="p-2">
                        <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${STATUS_BADGE[s.status]}`}>
                          {s.status}
                        </span>
                      </td>
                      <td className="p-2">
                        {s.certificateId ? (
                          <div>
                            <p className="font-mono text-xs font-bold text-navy">{s.certificateId}</p>
                            <p className="text-xs text-slate-500">
                              {s.percentage}% ({s.grade})
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">Not issued</span>
                        )}
                      </td>
                      <td className="space-x-3 p-2 text-xs font-semibold">
                        {s.status === "enrolled" && (
                          <button
                            onClick={() => {
                              setCompletingStudent(s);
                              setEndDate(computeEndDate(s.startDate, s.duration));
                              setIssueDate(new Date().toLocaleDateString("en-CA"));
                              setPercentage("80");
                              setGrade("A");
                              setCompleteError("");
                            }}
                            className="rounded bg-marigold px-2.5 py-1 text-navy hover:brightness-95"
                          >
                            Complete &amp; Issue
                          </button>
                        )}
                        {s.certificateId && (
                          <>
                            <button
                              onClick={() => setPreviewStudent(s)}
                              className="text-indigo-700 hover:underline"
                            >
                              Preview
                            </button>
                            <button
                              onClick={() => handleDownloadPdf(s)}
                              disabled={downloadingId === s.id}
                              className="text-emerald-700 hover:underline disabled:opacity-50"
                            >
                              {downloadingId === s.id ? "Generating PDF…" : "Download PDF"}
                            </button>
                            <Link href={`/verification/${s.certificateId}`} target="_blank" className="text-blue-700 hover:underline">
                              E-Certificate
                            </Link>
                            <button
                              onClick={() => setSelectedQrId(s.certificateId!)}
                              className="text-navy hover:underline"
                            >
                              QR
                            </button>
                          </>
                        )}
                        {s.status === "completed" && (
                          <button onClick={() => handleStatusToggle(s, "revoked")} className="text-red-600 hover:underline">
                            Revoke
                          </button>
                        )}
                        {s.status === "revoked" && (
                          <button onClick={() => handleStatusToggle(s, "completed")} className="text-green-700 hover:underline">
                            Restore
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
        )}
      </main>

      {/* QR Code Modal (for Students tab) */}
      {selectedQrId && activeTab === "students" && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
          <div className="w-full max-w-sm space-y-3">
            <QrCard id={selectedQrId} />
            <button
              onClick={() => setSelectedQrId("")}
              className="w-full rounded-md bg-white py-2 text-sm font-semibold text-navy shadow hover:bg-slate-100"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Complete Course Modal */}
      {completingStudent && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
          <form onSubmit={handleCompleteCourse} className="card w-full max-w-md space-y-3">
            <h2 className="text-xl font-bold text-navy">Complete Course &amp; Issue Certificate</h2>
            <p className="text-sm text-slate-600">
              Issuing certificate for <b>{completingStudent.name}</b> ({completingStudent.course} ·{" "}
              {completingStudent.duration}, started {formatDate(completingStudent.startDate)}).
            </p>
            <label className="block text-sm font-medium">
              Course End Date
              <input type="date" className="input mt-1" value={endDate} onChange={e => setEndDate(e.target.value)} required />
            </label>
            <label className="block text-sm font-medium">
              Certificate Issue Date
              <input type="date" className="input mt-1" value={issueDate} onChange={e => setIssueDate(e.target.value)} required />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-sm font-medium">
                Percentage
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  className="input mt-1"
                  value={percentage}
                  onChange={e => {
                    setPercentage(e.target.value);
                    setGrade(gradeFor(Number(e.target.value)));
                  }}
                  required
                />
              </label>
              <label className="text-sm font-medium">
                Grade
                <select className="input mt-1" value={grade} onChange={e => setGrade(e.target.value)}>
                  {["A+", "A", "B", "C", "D"].map(g => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
              </label>
            </div>
            {completeError && <p className="text-sm text-red-600">{completeError}</p>}
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setCompletingStudent(null)} className="rounded-md border px-4 py-2 text-sm">
                Cancel
              </button>
              <button type="submit" className="btn-gold !py-2">
                Issue Certificate
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Preview Certificate Modal */}
      {previewStudent && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/70 p-4">
          <div className="mb-3 flex w-full max-w-5xl items-center justify-between text-white">
            <p className="font-semibold">
              Landscape Certificate Preview — {previewStudent.name} ({previewStudent.certificateId})
            </p>
            <div className="flex gap-2">
              <button
                onClick={async () => {
                  if (!previewPdfRef.current || !previewStudent.certificateId) return;
                  const safeName = previewStudent.name.replace(/[^a-z0-9]+/gi, "-");
                  await downloadLandscapeCertificatePdf(
                    previewPdfRef.current,
                    `${previewStudent.certificateId}-${safeName}.pdf`
                  );
                }}
                className="btn-gold !py-1.5 text-sm"
              >
                Download A4 PDF
              </button>
              <button
                onClick={() => setPreviewStudent(null)}
                className="rounded-md bg-white/20 px-3 py-1.5 text-sm font-medium hover:bg-white/30"
              >
                Close
              </button>
            </div>
          </div>
          <div className="max-h-[85vh] max-w-full overflow-auto rounded-lg shadow-2xl">
            <PhysicalCertificate
              ref={previewPdfRef}
              student={previewStudent}
              courseInfo={courses.find(c => c.code === previewStudent.course)}
            />
          </div>
        </div>
      )}

      {/* Offscreen A4 Landscape Certificate for PDF capture */}
      {pdfTarget && (
        <div className="pointer-events-none fixed -left-[9999px] top-0" aria-hidden="true">
          <PhysicalCertificate ref={pdfRef} student={pdfTarget} courseInfo={pdfCourseInfo} />
        </div>
      )}
    </>
  );
}
