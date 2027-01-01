export type StudentStatus = "enrolled" | "completed" | "revoked";
export type RequestStatus = "pending" | "enrolled" | "dismissed";

export interface Course {
  code: string;
  title: string;
  duration: string;
  topics: string;
}

export interface AdmissionRequest {
  id: string;
  name: string;
  relation: "S/O" | "D/O";
  fatherName: string;
  photo?: string;
  course: string;
  duration: string;
  batch: "Morning" | "Afternoon";
  age: number;
  phone: string;
  status: RequestStatus;
  createdAt: string;
}

export interface Student {
  id: string;
  certificateId?: string;
  name: string;
  relation: "S/O" | "D/O";
  fatherName: string;
  photo: string;
  course: string;
  duration: string;
  batch?: string;
  phone?: string;
  startDate: string;
  endDate?: string;
  issueDate?: string;
  percentage?: number;
  grade?: string;
  status: StudentStatus;
}
