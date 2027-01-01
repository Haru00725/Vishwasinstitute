import Link from "next/link";
import Navbar from "@/components/Navbar";
import { courses, institute } from "@/lib/data";

export default function Home() {
  return (
    <>
      <Navbar />

      {/* Hero Start Banner */}
      <section className="relative overflow-hidden bg-[#0a2b21] text-white">
        {/* Mobile/iOS portrait banner */}
        <img
          src="/images/hero-banner-mobile.png"
          alt="Students learning at Vishwas Institute"
          className="absolute inset-0 h-full w-full object-cover object-top opacity-90 sm:hidden"
        />
        {/* Desktop/tablet landscape banner */}
        <img
          src="/images/hero-banner.png"
          alt="Students learning at Vishwas Institute"
          className="absolute inset-0 hidden h-full w-full object-cover object-right opacity-85 sm:block"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#08241b]/95 via-[#0a2e23]/80 to-[#0a2e23]/30 sm:bg-gradient-to-r sm:from-[#08241b]/95 sm:via-[#0a2e23]/80 sm:to-[#0a2e23]/25" />

        <div className="wrap relative z-10 pb-14 pt-36 sm:py-28">
          <p className="mb-4 inline-block rounded border border-mint/40 bg-white/10 px-3 py-1 text-xs font-medium text-mint">
            {institute.badge}
          </p>
          <h1 className="max-w-xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Practical Computer Training Taught By Expert Instructors
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-emerald-100/90 sm:text-base">
            Job-focused courses in DCA, ADCA, Tally Prime with GST, and Office Automation — with hands-on lab practice
            and QR-verified certificates.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#courses" className="btn-gold">
              Browse Course Catalog →
            </a>
            <Link href="/verify" className="btn border border-white/40 bg-white/10 text-white hover:bg-white/20">
              Verify Certificate
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-6 border-t border-white/15 pt-6 text-xs text-emerald-100/90">
            <div>
              <p className="font-bold text-mint">MSME Registered</p>
              <p>{institute.udyam}</p>
            </div>
            <div>
              <p className="font-bold text-mint">100% Practical</p>
              <p>1 Computer Per Student</p>
            </div>
            <div>
              <p className="font-bold text-mint">QR E-Certificates</p>
              <p>Instant Online Verification</p>
            </div>
          </div>
        </div>
      </section>

      {/* Soft Mint Feature Strip */}
      <section id="about" className="bg-mintSoft py-12">
        <div className="wrap grid gap-6 sm:grid-cols-3">
          {[
            ["Flexible Batch Schedule", "Morning, afternoon, and evening batches tailored for students and working learners."],
            ["Instructor-Led Lab Advantage", "One-on-one practical guidance on MS Office, Tally Prime + GST, and real projects."],
            ["QR-Verified Certificates", "Every graduate receives a physical certificate with a QR code linked to their E-Certificate."],
          ].map(([title, desc]) => (
            <div key={title} className="flex items-start gap-3.5 rounded-lg border border-[#d6e8de] bg-white p-5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-forest text-sm font-bold text-mint">
                ✓
              </span>
              <div>
                <h2 className="font-bold text-forest">{title}</h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Courses Section */}
      <section id="courses" className="wrap py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Our Programs</p>
            <h2 className="mt-1 text-3xl font-extrabold text-forest">Explore Our Computer Courses</h2>
          </div>
          <Link href="/apply" className="text-sm font-semibold text-forest hover:underline">
            Apply for Admission →
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map(c => (
            <article key={c.code} className="card flex flex-col justify-between transition-colors hover:border-forest/40">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded bg-mintSoft px-2.5 py-1 text-xs font-bold text-forest">
                    {c.code}
                  </span>
                  <span className="text-xs font-semibold text-emerald-700">{c.duration}</span>
                </div>
                <h3 className="mt-3 text-lg font-bold text-forest">{c.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{c.topics}</p>
              </div>
              <Link href="/apply" className="mt-5 inline-flex items-center text-sm font-semibold text-forest hover:text-emerald-700">
                Enroll in {c.code} →
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* Experience & Stats Banner */}
      <section className="wrap pb-16">
        <div className="grid items-center gap-8 rounded-lg border border-[#d6e8de] bg-mintSoft p-8 sm:grid-cols-2 sm:p-12">
          <div className="space-y-4">
            <h2 className="text-3xl font-extrabold leading-snug text-forest">
              We Give Students Practical Skills &amp; Trusted Certification
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Located at {institute.address}, {institute.name} focuses on real-world computer literacy, accounting,
              and office productivity.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/apply" className="btn-navy text-sm">
                Apply for Admission →
              </Link>
              <Link href="/verify" className="btn border border-forest/20 bg-white text-sm text-forest hover:bg-white/80">
                Check a Certificate
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-lg bg-mint p-6 text-[#0a2e23]">
              <p className="text-3xl font-extrabold">5+</p>
              <p className="mt-1 text-xs font-semibold">Career-Ready Courses</p>
            </div>
            <div className="rounded-lg bg-forest p-6 text-white">
              <p className="text-3xl font-extrabold text-mint">100%</p>
              <p className="mt-1 text-xs font-semibold text-emerald-100">Hands-On Lab Practice</p>
            </div>
            <div className="col-span-2 rounded-lg border border-[#d6e8de] bg-white p-6">
              <p className="text-sm font-bold text-forest">Instant QR E-Certificate Verification</p>
              <p className="mt-1 text-xs text-slate-600">
                Employers and institutions can scan any certificate QR code to verify student details and grades online.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Dark Forest Footer */}
      <footer id="contact" className="bg-forest text-emerald-100">
        <div className="wrap grid gap-8 py-12 sm:grid-cols-2">
          <div>
            <div className="flex items-center gap-2.5 text-lg font-bold text-white">
              <img
                src="/images/logo.png"
                alt={institute.name}
                className="h-10 w-10 rounded-full bg-white object-contain p-0.5"
              />
              {institute.name}
            </div>
            <p className="mt-3 max-w-md text-sm text-emerald-100/80">{institute.address}</p>
            <p className="mt-2 text-sm">
              <a href={`tel:${institute.phone.replace(/ /g, "")}`} className="hover:text-mint">
                {institute.phone}
              </a>{" "}
              · {institute.email}
            </p>
            <a className="btn-gold mt-5 text-sm" href={`https://wa.me/${institute.whatsapp}`}>
              Chat on WhatsApp →
            </a>
          </div>

          <div className="flex flex-col gap-2 text-sm sm:items-end">
            <p className="font-bold text-white">Quick Links</p>
            <a href="#about" className="hover:text-mint">About</a>
            <a href="#courses" className="hover:text-mint">Courses</a>
            <Link href="/apply" className="hover:text-mint">Apply for Admission</Link>
            <Link href="/verify" className="hover:text-mint">Verify Certificate</Link>
            <Link href="/admin" className="hover:text-mint">Staff Login</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
