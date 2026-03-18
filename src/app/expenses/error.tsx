"use client";

import { Button } from "@/components/ui/button";

export default function ExpensesError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <span className="text-6xl mb-4">😵</span>
      <h2 className="text-2xl font-bold">Something went wrong!</h2>
      <p className="mt-2 text-muted-foreground max-w-md">
        {error.message || "An unexpected error occurred while loading expenses."}
      </p>
      <Button onClick={reset} className="mt-6" size="lg">
        Try Again
      </Button>
    </div>
  );
}
