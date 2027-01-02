import type { Course, Student } from "./types";

export const institute = {
  name: "Vishwas Institute",
  badge: "Regd. Under Ministry of MSME, Govt. of India · UDYAM-HR-03-0132697",
  udyam: "UDYAM-HR-03-0132697",
  address: "Baba Hirdyram Colony Sec 24 Mujesar, Faridabad, Sec - 24 Faridabad, Haryana, FARIDABAD, 121001",
  email: "vikashgupta242004@gmail.com",
  phone: "+91 9599395695",
  whatsapp: "919599395695",
};

export const courses: Course[] = [
  { code: "DCA", title: "Diploma in Computer Applications", duration: "8 Months", topics: "Fundamentals, MS Office, Internet, Typing" },
  { code: "ADCA", title: "Advanced Diploma in Computer Applications", duration: "10 Months", topics: "MS Office, Tally, DTP, Programming Basics" },
  { code: "Tally Prime", title: "Tally Prime", duration: "4 Months", topics: "Vouchers, Inventory, Accounting, Payroll" },
  { code: "Tally + GST", title: "Tally + GST", duration: "4 Months", topics: "Tally Prime with GST Billing, Returns & Taxation" },
  { code: "Basic", title: "Basic Computer (Excel, MS Office, PowerPoint)", duration: "3 - 4 Months", topics: "MS Word, Excel, PowerPoint, Computer Basics" },
];

const avatar = (t: string) => "data:image/svg+xml," + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="#dbe4f5"/><text x="100" y="125" font-size="72" font-family="Arial" text-anchor="middle" fill="#10285c">${t}</text></svg>`);

const completed = (
  certificateId: string,
  name: string,
  relation: Student["relation"],
  fatherName: string,
  course: string,
  duration: string,
  startDate: string,
  endDate: string,
  percentage: number,
  grade: string
): Student => ({
  id: certificateId,
  certificateId,
  name,
  relation,
  fatherName,
  course,
  duration,
  batch: "Morning",
  startDate,
  endDate,
  issueDate: endDate,
  percentage,
  grade,
  status: "completed",
  photo: avatar(name.split(" ").map(w => w[0]).join("")),
});

export const seedStudents: Student[] = [
  completed("CERT2026001", "Rahul Sharma", "S/O", "Suresh Sharma", "ADCA", "10 Months", "2025-07-01", "2026-04-30", 86.5, "A+"),
  completed("CERT2026002", "Priya Verma", "D/O", "Anil Verma", "Tally + GST", "4 Months", "2026-04-01", "2026-07-31", 78, "A"),
  completed("CERT2026003", "Aman Khan", "S/O", "Imran Khan", "DCA", "8 Months", "2026-01-05", "2026-09-04", 68, "B"),
  {
    id: "ENR-2026-001",
    name: "Neha Gupta",
    relation: "D/O",
    fatherName: "Rajesh Gupta",
    course: "Basic",
    duration: "3 - 4 Months",
    batch: "Morning",
    startDate: "2026-10-01",
    status: "enrolled",
    photo: avatar("NG"),
  },
  {
    id: "ENR-2026-002",
    name: "Rohit Patel",
    relation: "S/O",
    fatherName: "Mahesh Patel",
    course: "Tally Prime",
    duration: "4 Months",
    batch: "Afternoon",
    startDate: "2026-11-01",
    status: "enrolled",
    photo: avatar("RP"),
  },
];
