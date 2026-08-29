import { type HTMLAttributes } from "react";

export function Skeleton({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-muted ${className}`}
      aria-hidden
      {...props}
    />
  );
}

function SkeletonPulse({ className = "" }: { className?: string }) {
  return <Skeleton className={className} />;
}

export function SkeletonHero() {
  return (
    <section className="gradient-royal relative overflow-hidden text-primary-foreground">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:py-20">
        <SkeletonPulse className="h-12 w-3/4" />
        <SkeletonPulse className="mt-5 h-5 w-1/2" />
        <div className="mt-9 flex gap-3">
          <SkeletonPulse className="h-10 w-36 rounded-full" />
          <SkeletonPulse className="h-10 w-36 rounded-full" />
        </div>
      </div>
    </section>
  );
}

export function SkeletonCard({ lines = 3 }: { lines?: number }) {
  return (
    <div className="glass rounded-2xl p-6">
      <SkeletonPulse className="h-8 w-8 rounded-xl" />
      <SkeletonPulse className="mt-4 h-5 w-2/3" />
      {Array.from({ length: lines }).map((_, i) => (
        <SkeletonPulse key={i} className="mt-3 h-4 w-full" />
      ))}
    </div>
  );
}

export function SkeletonGrid({ count = 4, lines = 2 }: { count?: number; lines?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} lines={lines} />
      ))}
    </div>
  );
}

export function SkeletonTable({ rows = 5, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="glass overflow-hidden rounded-2xl">
      <div className="space-y-0">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 border-t px-4 py-3">
            {Array.from({ length: cols }).map((_, j) => (
              <SkeletonPulse
                key={j}
                className={`h-4 ${j === 0 ? "w-12" : j === 1 ? "w-32" : "w-20"}`}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function SkeletonPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-14">
      <SkeletonHero />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SkeletonCard lines={5} />
        </div>
        <SkeletonCard lines={5} />
      </div>
      <SkeletonGrid />
    </div>
  );
}
