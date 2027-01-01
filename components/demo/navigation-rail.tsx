import {
  AssistantSteps,
  Bridge,
  Clock,
  Ellipsis,
  Globe,
  Home,
  Mains,
  Playbooks,
  Plugin,
  Task,
} from "@/components/icons";
import { cn } from "@/lib/utils";

/**
 * The app's navigation rail, shared by every desktop-window mockup on the
 * site so they all show the same app.
 */

export type IconComponent = React.FC<React.SVGProps<SVGSVGElement> & { filled?: boolean }>;

type RailItem = {
  label: string;
  icon: IconComponent;
  iconClassName?: string;
};

/**
 * The app's `NavigationRail`: the Mains mark over the sidebar's header, then
 * the destinations in a floating glass pill, with the account avatar at the
 * foot. Agent spaces have left the rail; a chat picks its agent instead. The
 * active destination draws its icon's `filled` variant, as the app does.
 */
const GLASS_RAIL_ITEMS: RailItem[] = [
  { label: "Home", icon: Home },
  { label: "Mates", icon: AssistantSteps },
  { label: "Playbooks", icon: Playbooks },
  { label: "Atlas", icon: Globe },
  { label: "Plugins", icon: Plugin, iconClassName: "-rotate-45" },
  { label: "Tasks", icon: Task },
  { label: "Pulse", icon: Clock },
  { label: "Bridge", icon: Bridge },
  { label: "Rail options", icon: Ellipsis },
];

export function GlassNavigationRail({
  activeLabel = "Home",
  voiceSlot,
}: {
  activeLabel?: string;
  /** The app's RealtimeVoiceDock: a live voice chat shows its orb here. */
  voiceSlot?: React.ReactNode;
}) {
  return (
    <div className="flex w-10 shrink-0 flex-col items-center pb-2">
      <span className="flex h-7 items-center">
        <Mains aria-label="Mains" className="size-3.5 text-primary-200" />
      </span>

      <div className="my-auto flex flex-col items-center gap-1 rounded-full bg-primary-50/4 px-1 py-1.5 glass-outline">
        {GLASS_RAIL_ITEMS.map(({ label, icon: Icon, iconClassName }) => {
          const active = label === activeLabel;
          return (
            <span
              key={label}
              title={label}
              className={cn(
                "flex size-6 items-center justify-center rounded-full",
                active ? "bg-primary-50/12 text-primary-50" : "text-primary-300"
              )}
            >
              <Icon className={cn("size-3.5", iconClassName)} {...(active && Icon !== Bridge ? { filled: true } : {})} />
            </span>
          );
        })}
      </div>

      {voiceSlot}
      {/* The account avatar, at the foot of the sidebar's bottom row. */}
      <span aria-hidden className="size-5 rounded-full bg-linear-to-b from-sky-300 via-sky-500 to-amber-700 glass-outline" />
    </div>
  );
}
