import Navbar from "@/components/Navbar";
import ApplyForm from "@/components/ApplyForm";

export default function ApplyPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-2xl px-4 py-12">
        <ApplyForm />
      </main>
    </>
  );
}
