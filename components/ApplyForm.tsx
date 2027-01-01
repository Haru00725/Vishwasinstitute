"use client";
import { useState } from "react";
import { courses } from "@/lib/data";
import { submitAdmissionRequest, uploadStudentPhoto } from "@/lib/store";

const DURATION_OPTIONS = ["3 Months", "6 Months"] as const;
const SHIFT_OPTIONS = ["Morning", "Afternoon"] as const;

export default function ApplyForm() {
  const [name, setName] = useState("");
  const [relation, setRelation] = useState<"S/O" | "D/O">("S/O");
  const [fatherName, setFatherName] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [course, setCourse] = useState(courses[0].code);
  const [duration, setDuration] = useState<string>(courses[0].duration === "3 Months" ? "3 Months" : "6 Months");
  const [batch, setBatch] = useState<"Morning" | "Afternoon">("Morning");
  const [age, setAge] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitted(false);
    const parsedAge = Number(age);
    if (!Number.isInteger(parsedAge) || parsedAge < 5 || parsedAge > 99) {
      return setError("Please enter a valid age (5–99).");
    }
    if (phone.replace(/\D/g, "").length < 10) {
      return setError("Please enter a valid 10-digit phone number.");
    }
    setSubmitting(true);
    try {
      const photoUrl = photoFile ? await uploadStudentPhoto(photoFile, "requests") : undefined;
      await submitAdmissionRequest({
        name: name.trim(),
        relation,
        fatherName: fatherName.trim(),
        photo: photoUrl,
        course,
        duration,
        batch,
        age: parsedAge,
        phone: phone.trim(),
      });
      setSubmitted(true);
      setName("");
      setFatherName("");
      setPhotoFile(null);
      setPhotoPreview("");
      setAge("");
      setPhone("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="card space-y-4 py-10 text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-mintSoft text-2xl font-bold text-forest">
          ✓
        </div>
        <h3 className="text-2xl font-bold text-navy">Application Submitted Successfully!</h3>
        <p className="mx-auto max-w-md text-sm leading-relaxed text-slate-600">
          Thank you for applying to <b>Vishwas Institute</b>. Our admissions team has received your details and will
          reach out to you shortly to confirm your batch and enrollment.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <a href="/" className="btn-navy text-sm">
            Back to Home
          </a>
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="btn border border-slate-300 bg-white text-sm text-forest hover:bg-slate-50"
          >
            Submit Another Application
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="card grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <h3 className="text-xl font-bold text-navy">Apply for Admission</h3>
        <p className="text-sm text-slate-600">
          Interested in a course? Submit your details and our team will confirm your enrollment.
        </p>
      </div>

      <label className="text-sm font-medium sm:col-span-2">
        Full Name
        <input
          className="input mt-1"
          placeholder="Enter your full name"
          value={name}
          onChange={e => setName(e.target.value)}
          required
        />
      </label>

      <label className="text-sm font-medium">
        Relation
        <select
          className="input mt-1"
          value={relation}
          onChange={e => setRelation(e.target.value as "S/O" | "D/O")}
        >
          <option value="S/O">S/O</option>
          <option value="D/O">D/O</option>
        </select>
      </label>

      <label className="text-sm font-medium">
        Father’s Name
        <input
          className="input mt-1"
          placeholder="Enter father's name"
          value={fatherName}
          onChange={e => setFatherName(e.target.value)}
          required
        />
      </label>

      <label className="text-sm font-medium sm:col-span-2">
        Student Photo
        <input
          type="file"
          accept="image/*"
          className="input mt-1"
          onChange={e => {
            const file = e.target.files?.[0];
            if (!file) return;
            setPhotoFile(file);
            setPhotoPreview(URL.createObjectURL(file));
            setError("");
          }}
        />
      </label>
      {photoPreview && (
        <img src={photoPreview} alt="Preview" className="h-20 w-20 rounded-full object-cover sm:col-span-2" />
      )}

      <label className="text-sm font-medium">
        Course to Learn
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
        Duration (Months)
        <select className="input mt-1" value={duration} onChange={e => setDuration(e.target.value)}>
          {DURATION_OPTIONS.map(d => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </label>

      <label className="text-sm font-medium sm:col-span-2">
        Shift / Batch
        <select
          className="input mt-1"
          value={batch}
          onChange={e => setBatch(e.target.value as "Morning" | "Afternoon")}
        >
          {SHIFT_OPTIONS.map(s => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </label>

      <label className="text-sm font-medium">
        Age
        <input
          type="number"
          min={5}
          max={99}
          className="input mt-1"
          placeholder="e.g. 19"
          value={age}
          onChange={e => setAge(e.target.value)}
          required
        />
      </label>

      <label className="text-sm font-medium">
        Phone Number
        <input
          type="tel"
          className="input mt-1"
          placeholder="e.g. 9876543210"
          value={phone}
          onChange={e => setPhone(e.target.value)}
          required
        />
      </label>

      {error && (
        <p className="text-sm text-red-600 sm:col-span-2" role="alert">
          {error}
        </p>
      )}

      <button disabled={submitting} className="btn-gold sm:col-span-2 disabled:opacity-60">
        {submitting ? "Submitting…" : "Submit Application"}
      </button>
    </form>
  );
}
