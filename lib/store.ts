import { courses as seedCourses, seedStudents } from "./data";
import { getSupabase } from "./supabase";
import type { AdmissionRequest, Course, RequestStatus, Student, StudentStatus } from "./types";

const STUDENTS_KEY = "institute_students_v2";
const COURSES_KEY = "institute_courses_v2";
const REQUESTS_KEY = "institute_requests_v1";

interface StudentRow {
  id: string;
  certificate_id: string | null;
  name: string;
  relation: "S/O" | "D/O";
  father_name: string;
  photo: string;
  course: string;
  duration: string;
  batch: string | null;
  phone: string | null;
  start_date: string;
  end_date: string | null;
  issue_date: string | null;
  percentage: number | null;
  grade: string | null;
  status: StudentStatus;
}

const mapRow = (r: StudentRow): Student => ({
  id: r.id,
  certificateId: r.certificate_id ?? undefined,
  name: r.name,
  relation: r.relation,
  fatherName: r.father_name,
  photo: r.photo,
  course: r.course,
  duration: r.duration,
  batch: r.batch ?? undefined,
  phone: r.phone ?? undefined,
  startDate: r.start_date,
  endDate: r.end_date ?? undefined,
  issueDate: r.issue_date ?? undefined,
  percentage: r.percentage != null ? Number(r.percentage) : undefined,
  grade: r.grade ?? undefined,
  status: r.status,
});

const localStudents = (): Student[] => {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(STUDENTS_KEY) || "[]");
  } catch {
    return [];
  }
};

const saveLocalStudents = (items: Student[]) => {
  localStorage.setItem(STUDENTS_KEY, JSON.stringify(items));
};

const localCourses = (): Course[] => {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(COURSES_KEY) || "[]");
  } catch {
    return [];
  }
};

async function resizePhotoToDataUrl(file: File): Promise<string> {
  const img = await createImageBitmap(file);
  const side = Math.min(img.width, img.height);
  const c = document.createElement("canvas");
  c.width = c.height = 300;
  c.getContext("2d")!.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 300, 300);
  return c.toDataURL("image/jpeg", 0.82);
}

export async function uploadStudentPhoto(file: File, folder = "photos"): Promise<string> {
  const sb = getSupabase();
  if (!sb) {
    return resizePhotoToDataUrl(file);
  }
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await sb.storage.from("student-photos").upload(path, file, {
    upsert: false,
    contentType: file.type || "image/jpeg",
  });
  if (error) throw new Error(error.message);
  const { data } = sb.storage.from("student-photos").getPublicUrl(path);
  return data.publicUrl;
}

export async function getCourses(): Promise<Course[]> {
  const sb = getSupabase();
  if (sb) {
    const { data, error } = await sb.from("courses").select("code, title, duration, topics").order("code");
    if (!error && data && data.length > 0) return data as Course[];
  }
  const extra = localCourses();
  const seen = new Set(seedCourses.map(c => c.code));
  return [...seedCourses, ...extra.filter(c => !seen.has(c.code))];
}

export async function addCourse(course: Course): Promise<Course> {
  const sb = getSupabase();
  if (sb) {
    const { data, error } = await sb.from("courses").insert(course).select().single();
    if (error) throw new Error(error.message);
    return data as Course;
  }
  const existing = localCourses();
  localStorage.setItem(COURSES_KEY, JSON.stringify([...existing, course]));
  return course;
}

export async function getStudents(courseCode?: string): Promise<Student[]> {
  const sb = getSupabase();
  if (sb) {
    let query = sb.from("students").select("*").order("created_at", { ascending: false });
    if (courseCode && courseCode !== "ALL") {
      query = query.eq("course", courseCode);
    }
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data as StudentRow[]).map(mapRow);
  }
  const merged = new Map<string, Student>();
  for (const s of seedStudents) merged.set(s.id, s);
  for (const s of localStudents()) merged.set(s.id, s);
  const all = Array.from(merged.values());
  return courseCode && courseCode !== "ALL" ? all.filter(s => s.course === courseCode) : all;
}

export async function getStudentByCertId(certId: string): Promise<Student | undefined> {
  const normalized = certId.trim().toUpperCase();
  const sb = getSupabase();
  if (sb) {
    const { data, error } = await sb
      .from("students")
      .select("*")
      .eq("certificate_id", normalized)
      .in("status", ["completed", "revoked"])
      .maybeSingle();
    if (error || !data) return undefined;
    return mapRow(data as StudentRow);
  }
  const all = await getStudents();
  return all.find(s => s.certificateId === normalized && (s.status === "completed" || s.status === "revoked"));
}

export async function enrollStudent(
  data: Omit<Student, "id" | "certificateId" | "status" | "endDate" | "issueDate" | "percentage" | "grade">
): Promise<Student> {
  const sb = getSupabase();
  if (sb) {
    const { data: row, error } = await sb
      .from("students")
      .insert({
        name: data.name,
        relation: data.relation,
        father_name: data.fatherName,
        photo: data.photo,
        course: data.course,
        duration: data.duration,
        batch: data.batch || "",
        phone: data.phone || "",
        start_date: data.startDate,
        status: "enrolled",
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return mapRow(row as StudentRow);
  }

  const student: Student = {
    ...data,
    id: `ENR-${Date.now().toString(36).toUpperCase()}`,
    status: "enrolled",
  };
  saveLocalStudents([...localStudents(), student]);
  return student;
}

async function nextCertificateId(issueDate: string): Promise<string> {
  const prefix = "CERT" + issueDate.slice(0, 4);
  const all = await getStudents();
  const maxNum = Math.max(
    0,
    ...all
      .map(s => s.certificateId)
      .filter((id): id is string => Boolean(id && id.startsWith(prefix)))
      .map(id => Number(id.slice(prefix.length)) || 0)
  );
  return prefix + String(maxNum + 1).padStart(3, "0");
}

export async function completeStudentCourse(
  studentId: string,
  completion: { endDate: string; issueDate: string; percentage: number; grade: string }
): Promise<Student> {
  const certificateId = await nextCertificateId(completion.issueDate);
  const sb = getSupabase();
  if (sb) {
    const { data, error } = await sb
      .from("students")
      .update({
        certificate_id: certificateId,
        end_date: completion.endDate,
        issue_date: completion.issueDate,
        percentage: completion.percentage,
        grade: completion.grade,
        status: "completed",
      })
      .eq("id", studentId)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return mapRow(data as StudentRow);
  }

  const all = await getStudents();
  const target = all.find(s => s.id === studentId);
  if (!target) throw new Error("Student not found.");
  const updated: Student = {
    ...target,
    certificateId,
    endDate: completion.endDate,
    issueDate: completion.issueDate,
    percentage: completion.percentage,
    grade: completion.grade,
    status: "completed",
  };
  const rest = localStudents().filter(s => s.id !== studentId);
  saveLocalStudents([...rest, updated]);
  return updated;
}

export async function setCertificateStatus(studentId: string, status: "completed" | "revoked"): Promise<Student> {
  const sb = getSupabase();
  if (sb) {
    const { data, error } = await sb
      .from("students")
      .update({ status })
      .eq("id", studentId)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return mapRow(data as StudentRow);
  }

  const all = await getStudents();
  const target = all.find(s => s.id === studentId);
  if (!target) throw new Error("Student not found.");
  const updated: Student = { ...target, status };
  const rest = localStudents().filter(s => s.id !== studentId);
  saveLocalStudents([...rest, updated]);
  return updated;
}

export function getVerificationUrl(certificateId: string): string {
  const origin =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    (typeof window !== "undefined" ? window.location.origin : "");
  return `${origin}/verification/${encodeURIComponent(certificateId)}`;
}

export const formatDate = (d?: string) => {
  if (!d) return "—";
  return new Date(d + "T00:00:00").toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

interface RequestRow {
  id: string;
  name: string;
  relation: "S/O" | "D/O" | null;
  father_name: string | null;
  photo: string | null;
  course: string;
  duration: string;
  batch: "Morning" | "Afternoon" | null;
  age: number;
  phone: string;
  status: RequestStatus;
  created_at: string;
}

const mapRequestRow = (r: RequestRow): AdmissionRequest => ({
  id: r.id,
  name: r.name,
  relation: r.relation || "S/O",
  fatherName: r.father_name || "",
  photo: r.photo || undefined,
  course: r.course,
  duration: r.duration,
  batch: r.batch === "Afternoon" ? "Afternoon" : "Morning",
  age: r.age,
  phone: r.phone,
  status: r.status,
  createdAt: r.created_at,
});

const localRequests = (): AdmissionRequest[] => {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(REQUESTS_KEY) || "[]");
  } catch {
    return [];
  }
};

const saveLocalRequests = (items: AdmissionRequest[]) => {
  localStorage.setItem(REQUESTS_KEY, JSON.stringify(items));
};

const initialsAvatar = (name: string) => {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(w => w[0]?.toUpperCase() || "")
    .join("") || "ST";
  return (
    "data:image/svg+xml," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="#dbe4f5"/><text x="100" y="125" font-size="72" font-family="Arial" text-anchor="middle" fill="#10285c">${initials}</text></svg>`
    )
  );
};

export async function submitAdmissionRequest(data: {
  name: string;
  relation: "S/O" | "D/O";
  fatherName: string;
  photo?: string;
  course: string;
  duration: string;
  batch: "Morning" | "Afternoon";
  age: number;
  phone: string;
}): Promise<void> {
  const sb = getSupabase();
  if (sb) {
    const { error } = await sb.from("admission_requests").insert({
      name: data.name,
      relation: data.relation,
      father_name: data.fatherName,
      photo: data.photo || "",
      course: data.course,
      duration: data.duration,
      batch: data.batch,
      age: data.age,
      phone: data.phone,
      status: "pending",
    });
    if (error) throw new Error(error.message);
    return;
  }
  const req: AdmissionRequest = {
    id: `REQ-${Date.now().toString(36).toUpperCase()}`,
    ...data,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  saveLocalRequests([req, ...localRequests()]);
}

export async function getAdmissionRequests(): Promise<AdmissionRequest[]> {
  const sb = getSupabase();
  if (sb) {
    const { data, error } = await sb
      .from("admission_requests")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data as RequestRow[]).map(mapRequestRow);
  }
  return localRequests();
}

export async function enrollFromRequest(req: AdmissionRequest): Promise<Student> {
  const today = new Date().toLocaleDateString("en-CA");
  const student = await enrollStudent({
    name: req.name,
    relation: req.relation || "S/O",
    fatherName: req.fatherName || "—",
    photo: req.photo || initialsAvatar(req.name),
    course: req.course,
    duration: req.duration,
    batch: req.batch || "Morning",
    phone: req.phone,
    startDate: today,
  });
  const sb = getSupabase();
  if (sb) {
    const { error } = await sb.from("admission_requests").update({ status: "enrolled" }).eq("id", req.id);
    if (error) throw new Error(error.message);
  } else {
    saveLocalRequests(localRequests().map(r => (r.id === req.id ? { ...r, status: "enrolled" } : r)));
  }
  return student;
}

export async function dismissAdmissionRequest(id: string): Promise<void> {
  const sb = getSupabase();
  if (sb) {
    const { error } = await sb.from("admission_requests").update({ status: "dismissed" }).eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  saveLocalRequests(localRequests().map(r => (r.id === id ? { ...r, status: "dismissed" } : r)));
}
