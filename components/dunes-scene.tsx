import { cn } from "@/lib/utils";

export function DunesScene({ sunrise = false, className }: { sunrise?: boolean; className?: string }) {
  const image = sunrise ? "/dunes-closing" : "/dunes-hero";

  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none size-full overflow-hidden",
        sunrise
          ? "bg-[radial-gradient(ellipse_at_80%_62%,#6c4338,transparent_48%),linear-gradient(#171824,#322835_65%,#15121a)]"
          : "bg-[radial-gradient(ellipse_at_24%_62%,#3c2421,transparent_46%),linear-gradient(#101118,#191620_62%,#100e10)]",
        className,
      )}
    >
      <picture className="block size-full">
        <source
          media="(max-width: 640px) and (orientation: portrait)"
          type="image/avif"
          srcSet={`${image}-portrait.avif`}
          width={1000}
          height={1600}
        />
        <source
          type="image/avif"
          srcSet={`${image}.avif 1800w, ${image}-2x.avif 3600w`}
          sizes="100vw"
        />
        <img
          src={`${image}.webp`}
          alt=""
          width={1800}
          height={sunrise ? 870 : 760}
          loading={sunrise ? "lazy" : undefined}
          fetchPriority={sunrise ? undefined : "high"}
          className={cn(
            "block size-full object-cover",
            sunrise
              ? "dunes-sunrise-light object-[72%_center]"
              : "motion-safe:animate-[dunes-drift_26s_ease-in-out_infinite_alternate]",
          )}
        />
      </picture>
    </div>
  );
}
