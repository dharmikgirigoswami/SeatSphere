export function MovieCardSkeleton() {
  return (
    <div className="flex flex-col">
      <div className="aspect-[2/3] w-full animate-pulse rounded-2xl border border-white/[0.06] bg-[#141416]" />
      <div className="mt-2.5 space-y-2 px-0.5">
        <div className="h-4 w-3/4 animate-pulse rounded-md bg-[#18181b]" />
        <div className="h-3 w-1/2 animate-pulse rounded-md bg-[#141416]" />
      </div>
    </div>
  );
}

export function MovieGridSkeleton({ count = 10 }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 lg:gap-x-5">
      {Array.from({ length: count }, (_, idx) => (
        <MovieCardSkeleton key={idx} />
      ))}
    </div>
  );
}

export function MovieDetailsSkeleton() {
  return (
    <div className="mx-auto max-w-[1320px] px-5 pt-10 pb-20 sm:px-8">
      <div className="flex flex-col gap-8 md:flex-row md:items-end">
        <div className="aspect-[2/3] w-48 shrink-0 animate-pulse rounded-2xl bg-[#141416] sm:w-56" />
        <div className="flex-1 space-y-4">
          <div className="h-5 w-40 animate-pulse rounded-full bg-[#141416]" />
          <div className="h-12 w-2/3 animate-pulse rounded-xl bg-[#18181b]" />
          <div className="h-4 w-1/2 animate-pulse rounded-md bg-[#141416]" />
          <div className="flex gap-3 pt-2">
            <div className="h-11 w-36 animate-pulse rounded-full bg-[#18181b]" />
            <div className="h-11 w-44 animate-pulse rounded-full bg-[#141416]" />
          </div>
        </div>
      </div>
    </div>
  );
}
