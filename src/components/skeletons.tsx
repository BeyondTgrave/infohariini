import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("animate-pulse rounded-lg bg-white/[0.06]", className)}
    />
  );
}

export function HeroSkeleton() {
  return (
    <div className="relative flex h-full min-h-[430px] flex-col justify-end overflow-hidden rounded-2xl border border-white/10 bg-night-850 p-6 sm:min-h-[470px] lg:min-h-[520px]">
      <Skeleton className="absolute left-5 top-5 h-7 w-24 rounded-md" />
      <Skeleton className="h-8 w-[88%]" />
      <Skeleton className="mt-2.5 h-8 w-[64%]" />
      <Skeleton className="mt-4 h-4 w-[82%]" />
      <Skeleton className="mt-2 h-4 w-[58%]" />
      <div className="mt-5 flex items-center gap-2.5">
        <Skeleton className="h-7 w-7 rounded-full" />
        <Skeleton className="h-3.5 w-28" />
        <Skeleton className="h-3.5 w-20" />
      </div>
    </div>
  );
}

export function ListSkeleton() {
  return (
    <div className="card-surface flex h-full flex-col p-4 sm:p-5">
      <div className="flex items-center justify-between">
        <Skeleton className="h-5 w-36" />
        <Skeleton className="h-3.5 w-16" />
      </div>
      <div className="mt-5 flex flex-1 flex-col gap-5">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex gap-3.5">
            <Skeleton className="h-[68px] w-[92px] shrink-0 rounded-xl" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-20" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function WeatherSkeleton() {
  return (
    <div className="min-h-[280px] animate-pulse rounded-2xl border border-sky-300/15 bg-gradient-to-br from-[#12306b]/80 to-[#1a4fae]/60 p-5">
      <div className="flex items-center gap-2.5">
        <div className="h-9 w-9 rounded-xl bg-white/15" />
        <div className="space-y-1.5">
          <div className="h-4 w-28 rounded bg-white/15" />
          <div className="h-3 w-20 rounded bg-white/10" />
        </div>
      </div>
      <div className="mt-5 flex items-center gap-4">
        <div className="h-16 w-16 rounded-full bg-white/15" />
        <div className="space-y-2">
          <div className="h-12 w-24 rounded bg-white/15" />
          <div className="h-3.5 w-28 rounded bg-white/10" />
        </div>
      </div>
      <div className="mt-5 grid grid-cols-3 gap-2">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-16 rounded-lg bg-white/10" />
        ))}
      </div>
    </div>
  );
}

export function TrafficSkeleton() {
  return (
    <div className="card-surface min-h-[240px] p-4 sm:p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Skeleton className="h-9 w-9 rounded-xl" />
          <div className="space-y-1.5">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-20" />
          </div>
        </div>
        <Skeleton className="h-7 w-20 rounded-full" />
      </div>
      <Skeleton className="mt-4 h-[112px] w-full rounded-xl" />
      <Skeleton className="mt-3 h-4 w-3/4" />
      <Skeleton className="mt-2 h-3 w-full" />
    </div>
  );
}

export function FeaturedSkeleton() {
  return (
    <div>
      <div className="flex items-center justify-between">
        <Skeleton className="h-5 w-52" />
        <Skeleton className="h-3.5 w-20" />
      </div>
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="rounded-2xl border border-white/[0.07] bg-night-850/60 p-3">
            <Skeleton className="aspect-[16/10] w-full rounded-xl" />
            <Skeleton className="mt-3.5 h-4 w-full" />
            <Skeleton className="mt-2 h-4 w-4/5" />
            <Skeleton className="mt-3.5 h-3 w-28" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function TopicsSkeleton() {
  return (
    <div className="card-surface flex h-full min-h-[320px] flex-col p-4 sm:p-5">
      <Skeleton className="h-5 w-36" />
      <div className="mt-5 flex-1 space-y-4">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="h-7 w-7 rounded-full" />
            <div className="flex-1 space-y-1.5">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-24" />
            </div>
            <Skeleton className="h-11 w-14 rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function NewsGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-2xl border border-white/[0.07] bg-night-850/60 p-3">
          <Skeleton className="aspect-[16/10] w-full rounded-xl" />
          <Skeleton className="mt-3.5 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-4/5" />
          <Skeleton className="mt-3.5 h-3 w-28" />
        </div>
      ))}
    </div>
  );
}
