import Image from "next/image";
import { motion } from "framer-motion";
import { coverSrc } from "@/components/demo/atlas-pages";
import { Glass, StatusBar } from "@/components/demo/phone-parts";
import { ScaleToFit } from "@/components/demo/scale-to-fit";
import { FOCUS } from "@/components/feature-card";
import { Bridge, ChevronLeft, Compass, Ellipsis } from "@/components/icons";
import { cn } from "@/lib/utils";

/*
 * One short Atlas page as it looks on two Macs and an iPhone, each with its own
 * copy of what's checked off.
 */

export const SHARED_TODOS = ["Reserve the boat", "Find the keys", "Pack the coffee", "Save the map"] as const;
const TITLE = "Cabin weekend";
const NOTE = "The road closes at ten, so leave right after work. The neighbor has firewood.";

function Cover({ sizes }: { sizes: string }) {
  return <Image src={coverSrc("twilight-loch")} alt="" fill sizes={sizes} className="object-cover object-[50%_60%]" />;
}

/** Sized from its own font size, like the rest of a page. */
function Check({ done }: { done: boolean }) {
  return (
    <span
      className={cn(
        "grid size-[1.25em] shrink-0 place-items-center rounded-[0.32em] transition-colors duration-200",
        done ? "bg-[#245ee5]" : "inset-ring inset-ring-primary-600"
      )}
    >
      <svg aria-hidden viewBox="0 0 12 12" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-[0.85em]">
        <motion.path
          d="m2.5 6.3 2.4 2.4 4.6-5.2"
          initial={false}
          animate={done ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
          transition={{ duration: 0.25, ease: "easeOut", opacity: { duration: 0.05 } }}
        />
      </svg>
    </span>
  );
}

/** The page in a small window. Its to-dos can be checked. */
export function MacPage({ device, Icon, done, onToggle, className }: {
  device: string;
  Icon: React.FC<React.SVGProps<SVGSVGElement>>;
  done: readonly boolean[];
  onToggle: (index: number) => void;
  className?: string;
}) {
  return (
    <div role="group" aria-label={`${TITLE} on the ${device}`} className={className}>
      <p aria-hidden className="mb-2.5 flex items-center gap-1.5 text-xs text-primary-400">
        <Icon className="size-3.5" />
        {device}
      </p>
      <div className="h-96 overflow-hidden rounded-xl bg-primary-950 text-[10.5px] sm:text-xs">
        <div className="relative h-16 sm:h-20">
          <Cover sizes="260px" />
          <span aria-hidden className="absolute top-2.5 left-2.5 flex gap-1.25">
            {[0, 1, 2].map((dot) => (
              <span key={dot} className="size-1.75 rounded-full bg-[#fff]/45" />
            ))}
          </span>
        </div>
        <div className="px-2.5 sm:px-4">
          <span aria-hidden className="relative -mt-3.5 mb-2 grid size-7.5 place-items-center rounded-lg bg-primary-950">
            <Compass className="size-5 text-amber-400" />
          </span>
          <p className="mb-2 text-sm font-semibold tracking-tight text-primary-50 sm:text-base">{TITLE}</p>
          {SHARED_TODOS.map((todo, index) => (
            <button
              key={todo}
              type="button"
              role="checkbox"
              aria-checked={done[index]}
              onClick={() => onToggle(index)}
              className={cn(
                "flex w-full cursor-pointer items-center gap-[0.7em] rounded-md py-[0.42em] text-left whitespace-nowrap transition-colors", FOCUS,
                done[index] ? "text-primary-500" : "text-primary-200 hover:text-primary-50"
              )}
            >
              <Check done={done[index]} />
              {todo}
            </button>
          ))}
          <p aria-hidden className="mt-3 leading-relaxed text-primary-400">{NOTE}</p>
        </div>
      </div>
    </div>
  );
}

export type Flight = { id: number; from: "mini" | "laptop" };
/** From one Mac to the other. */
export const FLIGHT_S = 0.95;
const TRAIL = 0.34;
const LINE = "M0 92 C44 92 36 28 80 28";

/** The line between the Macs. Each change crosses it, by way of Bridge. */
export function BridgeLine({ flights, onLand, className }: {
  flights: readonly Flight[];
  onLand: (id: number) => void;
  className?: string;
}) {
  const last = flights[flights.length - 1];
  return (
    <div aria-hidden className={cn("relative aspect-2/3", className)}>
      <svg viewBox="0 0 80 120" fill="none" className="absolute inset-0 size-full">
        <path d={LINE} stroke="var(--color-primary-50)" strokeOpacity={0.2} strokeWidth={1.5} />
        {flights.map(({ id, from }) => (
          <motion.path
            key={id}
            d={LINE}
            stroke="#7da2f5"
            strokeWidth={2}
            initial={{ pathLength: TRAIL, pathOffset: from === "mini" ? -TRAIL : 1 }}
            animate={{ pathOffset: from === "mini" ? 1 : -TRAIL }}
            transition={{ duration: FLIGHT_S, ease: [0.45, 0.05, 0.4, 1] }}
            onAnimationComplete={() => onLand(id)}
          />
        ))}
      </svg>
      <motion.span
        key={last?.id ?? "still"}
        initial={{ scale: 1, color: "#8b8b85" }}
        animate={last ? { scale: [1, 1.14, 1], color: ["#8b8b85", "#9db9fa", "#8b8b85"] } : { scale: 1, color: "#8b8b85" }}
        transition={{ duration: 0.6, delay: FLIGHT_S * 0.3 }}
        className="absolute top-1/2 left-1/2 -mt-3.5 -ml-3.5 grid size-7 place-items-center rounded-full bg-[color-mix(in_oklab,var(--color-primary-50)_8%,var(--panel))] sm:-mt-5.5 sm:-ml-5.5 sm:size-11"
      >
        <Bridge className="size-4 sm:size-5.5" />
      </motion.span>
    </div>
  );
}

/** A pull down far enough to show the spinner, in points. */
const PULL = 96;

/** The page in the iPhone app, which reads it again after a pull. */
export function PhonePage({ done, refreshing, className }: { done: readonly boolean[]; refreshing: boolean; className?: string }) {
  return (
    <div role="img" aria-label={`${TITLE} in the Mains iPhone app`} className={className}>
      <ScaleToFit designWidth={402} designHeight={874}>
        <div
          aria-hidden
          className="relative size-full overflow-hidden rounded-[58px] bg-[#000] text-left text-[#fff] select-none"
          style={{ fontFamily: "-apple-system, BlinkMacSystemFont, system-ui, sans-serif" }}
        >
          <motion.span initial={false} animate={{ opacity: refreshing ? 1 : 0 }} transition={{ duration: 0.2 }} className="absolute inset-x-0 top-15 flex justify-center">
            <svg viewBox="0 0 24 24" className="size-6 animate-spin text-[#8e8e93] [animation-timing-function:steps(8)]" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              {Array.from({ length: 8 }, (_, spoke) => (
                <path key={spoke} d="M12 3v4.2" transform={`rotate(${spoke * 45} 12 12)`} opacity={0.2 + spoke * 0.11} />
              ))}
            </svg>
          </motion.span>
          <motion.div initial={false} animate={{ y: refreshing ? PULL : 0 }} transition={{ type: "spring", stiffness: 190, damping: 25 }}>
            <div className="relative h-56">
              <Cover sizes="320px" />
            </div>
            <div className="px-6">
              <Compass className="relative -mt-7 size-16 text-amber-400" />
              <p className="mt-4 mb-5 text-[32px] leading-tight font-bold tracking-tight">{TITLE}</p>
              {SHARED_TODOS.map((todo, index) => (
                <p key={todo} className={cn("flex items-center gap-3 py-1.75 text-[18px] transition-colors", done[index] && "text-[#8e8e93]")}>
                  <Check done={done[index]} />
                  {todo}
                </p>
              ))}
              <p className="mt-4 text-[18px] leading-[26px]">{NOTE}</p>
            </div>
          </motion.div>

          <StatusBar />
          <Glass className="absolute top-17 left-5.5 size-11.5 rounded-full">
            <ChevronLeft className="size-5.5" />
          </Glass>
          <Glass className="absolute top-17 right-5.5 size-11.5 rounded-full">
            <Ellipsis className="size-5" />
          </Glass>
          {/* A hairline, so a black phone still has an edge on a dark card. */}
          <span className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.09)]" />
        </div>
      </ScaleToFit>
    </div>
  );
}
