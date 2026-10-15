"use client";

import { useState } from "react";
import useSWR from "swr";
import type { Course } from "@/lib/courses";

const API = process.env.NEXT_PUBLIC_API_URL;

async function fetcher(url: string): Promise<Course[]> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`API error: ${response.status}`);
  return response.json();
}

export function ElectiveFilter() {
  const [onlyElective, setOnlyElective] = useState(false);
  const query = onlyElective ? "?is_elective=true" : "";
  const { data, error, isLoading } = useSWR(`${API}/courses${query}`, fetcher);

  return (
    <div className="font-cormorant text-lg">
      <label className="flex items-center gap-3 text-xl font-semibold">
        <input
          type="checkbox"
          checked={onlyElective}
          onChange={(event) => setOnlyElective(event.target.checked)}
          className="size-4 accent-[#8b0000]"
        />
        Electives only
      </label>
      {error && <p className="mt-5 text-red-700">Failed to load courses</p>}
      {isLoading && <p className="mt-5">Loading courses…</p>}
      {data && (
        <ul className="mt-5 space-y-2 border-l-2 border-[#8b7355] pl-5 dark:border-[#d4af37]">
          {data.map((course) => (
            <li key={course.id}>
              {course.title} — {course.credits} cr.
              {course.isElective && " · elective"}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
