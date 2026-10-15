"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function Error({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto max-w-4xl p-8">
      <h1 className="font-cinzel text-3xl font-bold">Something went wrong</h1>
      <p className="mt-3 text-xl">Could not load the data. The backend may not be running.</p>
      <Button className="mt-6" variant="medieval" onClick={() => retry()}>
        Try again
      </Button>
    </main>
  );
}
