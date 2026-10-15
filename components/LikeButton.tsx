"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { Course } from "@/lib/courses";

type LikeButtonProps = {
  courseId: string;
  initialLikes: number;
};

const API = process.env.NEXT_PUBLIC_API_URL;

export default function LikeButton({ courseId, initialLikes }: LikeButtonProps) {
  const [likes, setLikes] = useState<number>(initialLikes);
  const [failed, setFailed] = useState(false);

  async function handleLike() {
    setFailed(false);
    try {
      const response = await fetch(`${API}/courses/${courseId}/like`, {
        method: "POST",
      });
      if (!response.ok) throw new Error(`API error: ${response.status}`);
      const course: Course = await response.json();
      setLikes(course.likes);
    } catch {
      setFailed(true);
    }
  }

  return (
    <div>
      <Button
        variant="medieval"
        onClick={handleLike}
        className="gap-3 text-lg font-cormorant px-6 py-4 h-auto"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
        </svg>
        {likes} {likes === 1 ? 'Endorsement' : 'Endorsements'}
      </Button>
      {failed && <p className="mt-2 text-sm text-red-600">Failed to like the course</p>}
    </div>
  );
}
