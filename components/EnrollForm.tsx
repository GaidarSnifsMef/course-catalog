"use client";

import { useState, type FormEvent } from "react";
import type { Enrollment } from "@/lib/courses";
import { Button } from "@/components/ui/button";

const API = process.env.NEXT_PUBLIC_API_URL;

type EnrollFormProps = {
  courseId: string;
};

type Status = "idle" | "sending" | "done" | "rejected" | "error";

export function EnrollForm({ courseId }: EnrollFormProps) {
  const [studentName, setStudentName] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setMessage("");

    try {
      const response = await fetch(`${API}/enrollments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId, studentName }),
      });

      if (response.status === 422) {
        const data: { detail: { msg: string }[] } = await response.json();
        setMessage(data.detail[0]?.msg ?? "Invalid data");
        setStatus("rejected");
        return;
      }
      if (!response.ok) throw new Error(`API error: ${response.status}`);

      const enrollment: Enrollment = await response.json();
      setMessage(`Enrollment number: ${enrollment.id}`);
      setStatus("done");
    } catch {
      setStatus("error");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex max-w-sm flex-col gap-3">
      <label htmlFor="studentName" className="font-semibold">Your name</label>
      <input
        id="studentName"
        value={studentName}
        onChange={(event) => setStudentName(event.target.value)}
        className="rounded-sm border-2 border-[#8b7355] bg-[#fffcf5] px-3 py-2 text-[#2c1c16] dark:border-[#d4af37] dark:bg-[#1a1110] dark:text-[#e8dcb8]"
      />
      <Button type="submit" variant="medieval" disabled={status === "sending"}>
        {status === "sending" ? "Enrolling…" : "Enroll"}
      </Button>
      {status === "done" && <p aria-live="polite">You are enrolled. {message}</p>}
      {status === "rejected" && <p aria-live="polite" className="text-red-700">The server rejected the data: {message}</p>}
      {status === "error" && <p aria-live="polite" className="text-red-700">Could not submit the enrollment</p>}
    </form>
  );
}
