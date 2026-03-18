export default function ExpensesLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex items-center justify-between">
        <div>
          <div className="h-9 w-48 rounded-lg bg-muted" />
          <div className="mt-2 h-5 w-32 rounded bg-muted" />
        </div>
        <div className="h-10 w-36 rounded-lg bg-muted" />
      </div>

      {/* Filter skeleton */}
      <div className="rounded-xl border bg-card p-4 space-y-4">
        <div className="h-5 w-16 rounded bg-muted" />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-9 rounded-md bg-muted" />
          ))}
        </div>
      </div>

      {/* Expense card skeletons */}
      <div className="space-y-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="flex items-center justify-between rounded-xl border-l-4 border-l-muted border bg-card p-4"
            style={{
              animationDelay: `${i * 100}ms`,
            }}
          >
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-full bg-muted" />
              <div className="space-y-2">
                <div className="h-5 w-40 rounded bg-muted" />
                <div className="h-4 w-24 rounded bg-muted" />
              </div>
            </div>
            <div className="h-6 w-20 rounded bg-muted" />
          </div>
        ))}
      </div>
    </div>
  );
}
