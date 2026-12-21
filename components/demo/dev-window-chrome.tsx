import { GlassNavigationRail, type IconComponent } from "@/components/demo/navigation-rail";
import { NewButton } from "@/components/demo/new-menu";
import { SidebarModePicker } from "@/components/demo/sidebar-mode-picker";
import { SquareSpinner } from "@/components/demo/spinners";
import {
  ChevronLeft,
  ChevronRight,
  ClaudeMark,
  Codex,
  Document,
  Edit,
  Home,
  MainsStroke,
  Plus,
  SidebarClose,
  World,
} from "@/components/icons";
import { cn } from "@/lib/utils";

/**
 * The Mains 1.2 window chrome shared by the developer page's mockups: the
 * title bar (window controls, back and forward, the window's own title or
 * tab group, then its actions and New), the Mains mark over the floating
 * glass rail, and the Code sidebar of projects and their chats.
 */

/** Rail plus panel. The title bar's window-controls segment matches it. */
export const SIDEBAR_WIDTH = "w-56";

export const CODEX_ICON = <Codex className="size-3 shrink-0 text-primary-100" />;
export const CLAUDE_ICON = <ClaudeMark className="size-3 shrink-0 text-[#d97757]" />;

export type SidebarChat = {
  title: string;
  icon: React.ReactNode;
  /** How long ago it last ran; a running chat shows the spinner instead. */
  age?: string;
  running?: boolean;
  active?: boolean;
};

export type SidebarProject = {
  name: string;
  icon: IconComponent;
  tint: string;
  /** Present when the project is expanded. */
  chats?: SidebarChat[];
};

/** The developer's projects, with `expanded` open on `chats`. */
export function sidebarProjects(expanded: "mains" | "website", chats: SidebarChat[]): SidebarProject[] {
  const projects: SidebarProject[] = [
    // The theme's accent, as in the app; blue where no theme sets one.
    { name: "mains", icon: MainsStroke, tint: "text-(--color-accent,var(--color-blue-400))" },
    { name: "website", icon: World, tint: "text-orange-500" },
    { name: "docs", icon: Document, tint: "text-amber-500" },
    { name: "home", icon: Home, tint: "text-green-500" },
  ];
  return projects.map((project) => (project.name === expanded ? { ...project, chats } : project));
}

/** The window's title: an icon and the open chat's or page's name. */
export function WindowTitle({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <span className="flex min-w-0 items-center gap-1.5 pl-1 text-[10px] font-medium text-primary-100">
      {icon}
      <span className="truncate">{children}</span>
    </span>
  );
}

/**
 * The 1.2 title bar: window controls, the sidebar toggle and back/forward
 * (over the sidebar when it is open), the title, then actions and New.
 */
export function ChromeTitleBar({
  sidebar,
  title,
  actions,
  showNew = true,
}: {
  sidebar: boolean;
  title?: React.ReactNode;
  actions?: React.ReactNode;
  showNew?: boolean;
}) {
  return (
    <div className="flex h-9.5 shrink-0 items-center">
      <div className={cn("flex shrink-0 items-center gap-3 px-3", sidebar && SIDEBAR_WIDTH)}>
        <div className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
        </div>
        <SidebarClose className={cn("size-3.5", sidebar ? "text-primary-300" : "text-primary-500")} />
        <span className="flex items-center gap-1.5 text-primary-500">
          <ChevronLeft className="size-3" />
          <ChevronRight className="size-3" />
        </span>
      </div>

      <div className="flex min-w-0 flex-1 items-center gap-2 pr-2">
        {title}
        <div className="ml-auto flex items-center gap-2.5 text-primary-500">
          {actions}
          {showNew && <NewButton />}
        </div>
      </div>
    </div>
  );
}

export function ChatRow({ title, icon, age, running, active }: SidebarChat) {
  return (
    <div className={cn("flex items-center gap-1.5 rounded-lg py-1 pr-2 pl-5", active && "bg-primary-50/5 glass-outline")}>
      {icon}
      <span className={cn("min-w-0 flex-1 truncate text-[10px]", active ? "text-primary-50" : "text-primary-100")}>
        {title}
      </span>
      {running ? (
        <SquareSpinner className="size-2.5 text-primary-300" />
      ) : (
        <span className="shrink-0 text-[9px] text-primary-500 tabular-nums">{age}</span>
      )}
    </div>
  );
}

/**
 * The Code sidebar: header, New chat, then projects and their chats.
 * `footer` sits at its foot, over the list — the background-runs dock.
 */
/** The sidebar's header: the name, the space mode picker and Search Mains. */
export function SidebarHeader({ mode = "code" }: { mode?: "code" | "work" | "chat" }) {
  return (
    <div className="flex h-7 items-center gap-1">
      <span className="shrink-0 pr-1 text-[11px] font-medium tracking-wide text-primary-50">Mains</span>
      <div className="min-w-0 flex-1 [&>div]:mb-0">
        <SidebarModePicker mode={mode} />
      </div>
    </div>
  );
}

/** A project row: its icon, name and the disclosure chevron. */
export function ProjectRow({
  name,
  icon: Icon,
  tint,
  expanded,
}: {
  name: string;
  icon: IconComponent;
  tint: string;
  expanded?: boolean;
}) {
  return (
    <div className="flex items-center gap-1.5 px-1.5 py-1">
      <Icon className={cn("size-3 shrink-0", tint)} />
      <span className="truncate text-[10px] font-medium text-primary-50">{name}</span>
      <ChevronRight className={cn("size-2.5 shrink-0 text-primary-500", expanded && "rotate-90")} />
    </div>
  );
}

function SidebarPanel({ projects, footer }: { projects: SidebarProject[]; footer?: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col pr-2 pb-2">
      <SidebarHeader mode="code" />

      <div className="mt-2 flex items-center gap-2 rounded-lg px-1.5 py-1 text-[10px] text-primary-100">
        <Edit className="size-3 text-primary-100" />
        <span>New chat</span>
        <span className="ml-auto text-[9px] text-primary-400">⌘N</span>
      </div>

      <div className="mt-3 flex items-center justify-between px-1.5 py-1">
        <span className="text-[10px] font-medium text-primary-500">Projects</span>
        <Plus className="size-3 text-primary-400" />
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-hidden">
        {projects.map(({ name, icon: Icon, tint, chats }) => (
          <div key={name} className="flex flex-col gap-0.5">
            <ProjectRow name={name} icon={Icon} tint={tint} expanded={!!chats} />
            {chats?.map((chat) => <ChatRow key={chat.title} {...chat} />)}
          </div>
        ))}
      </div>
      {footer}
    </div>
  );
}

/** The rail with the sidebar beside it, `SIDEBAR_WIDTH` unless `className` says otherwise. */
export function DevSidebar({
  projects,
  footer,
  voiceSlot,
  activeLabel,
  className,
}: {
  projects: SidebarProject[];
  footer?: React.ReactNode;
  voiceSlot?: React.ReactNode;
  activeLabel?: string;
  className?: string;
}) {
  return (
    <aside className={cn("flex shrink-0", SIDEBAR_WIDTH, className)}>
      <GlassNavigationRail activeLabel={activeLabel} voiceSlot={voiceSlot} />
      <SidebarPanel projects={projects} footer={footer} />
    </aside>
  );
}

/**
 * One chrome layer under the title bar, rail and sidebar, around `children`
 * (the content). `projects` draws the Code sidebar and `sidebar` any other
 * panel; with neither the sidebar is collapsed and the rail stands alone, as
 * the app leaves it.
 */
export function DevChrome({
  title,
  actions,
  projects,
  sidebar,
  activeLabel,
  voiceSlot,
  showNew,
  children,
}: {
  title?: React.ReactNode;
  actions?: React.ReactNode;
  projects?: SidebarProject[];
  /** A sidebar panel other than the Code one, beside the rail. */
  sidebar?: React.ReactNode;
  /** The rail's current destination. */
  activeLabel?: string;
  /** The rail's voice dock, just above the avatar. */
  voiceSlot?: React.ReactNode;
  showNew?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex h-full flex-col bg-(--demo-chrome)">
      <ChromeTitleBar sidebar={!!(projects || sidebar)} title={title} actions={actions} showNew={showNew} />
      <div className="flex min-h-0 flex-1">
        {projects ? (
          <DevSidebar projects={projects} activeLabel={activeLabel} voiceSlot={voiceSlot} />
        ) : (
          <aside className={cn("flex shrink-0", sidebar && SIDEBAR_WIDTH)}>
            <GlassNavigationRail activeLabel={activeLabel} voiceSlot={voiceSlot} />
            {sidebar}
          </aside>
        )}
        {children}
      </div>
    </div>
  );
}
