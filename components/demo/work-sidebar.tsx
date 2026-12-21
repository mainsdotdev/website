import { ChatRow, ProjectRow, SidebarHeader } from "@/components/demo/dev-window-chrome";
import { WORK_PROJECTS } from "@/components/demo/work-projects";
import { Codex, Edit, Plus } from "@/components/icons";
import { cn } from "@/lib/utils";

/**
 * The Work sidebar in 1.2: the header with the space mode picker, New chat,
 * then Projects — each expandable to its chats — over a flat Recents list,
 * as the app's `SidebarChatList` lays them out.
 */

export type WorkSidebarChat = { id: string; title: string; icon?: React.ReactNode; age?: string; running?: boolean };

const CODEX_ICON = <Codex className="size-3 shrink-0 text-primary-100" />;

function WorkChat({
  chat,
  active,
  onOpen,
}: {
  chat: WorkSidebarChat;
  active: boolean;
  onOpen?: (id: string) => void;
}) {
  const row = <ChatRow title={chat.title} icon={chat.icon ?? CODEX_ICON} age={chat.age} running={chat.running} active={active} />;
  if (!onOpen) return <div aria-current={active ? "page" : undefined}>{row}</div>;
  return (
    <button
      type="button"
      aria-current={active ? "page" : undefined}
      onClick={() => onOpen(chat.id)}
      className="block w-full cursor-pointer rounded-lg text-left transition-colors hover:bg-primary-50/5 focus-visible:outline-1 focus-visible:outline-primary-400"
    >
      {row}
    </button>
  );
}

export function WorkSidebarPanel({
  projectChats = {},
  recents = [],
  active,
  onOpen,
  className,
}: {
  /** Chats by project; a project listed here is expanded, an empty list shows "No chats". */
  projectChats?: Record<string, WorkSidebarChat[]>;
  /** Chats outside any project, newest first. */
  recents?: WorkSidebarChat[];
  /** The chat on screen. */
  active?: string;
  onOpen?: (id: string) => void;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 flex-1 flex-col pr-2 pb-2", className)}>
      <SidebarHeader mode="work" />

      <div className="mt-2 flex items-center gap-2 rounded-lg px-1.5 py-1 text-[10px] text-primary-100">
        <Edit className="size-3" />
        <span>New chat</span>
        <span className="ml-auto text-[9px] text-primary-400">⌘N</span>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <div className="mt-3 flex items-center justify-between px-1.5 py-1">
          <span className="text-[10px] font-medium text-primary-500">Projects</span>
          <Plus className="size-3 text-primary-400" />
        </div>

        <div className="flex flex-col gap-0.5">
          {WORK_PROJECTS.map(({ name, Icon, tint }) => {
            const chats = projectChats[name];
            return (
              <div key={name} className="flex flex-col gap-0.5">
                <ProjectRow name={name} icon={Icon} tint={tint} expanded={!!chats} />
                {chats?.length === 0 && <p className="py-1 pl-5 text-[9px] text-primary-500">No chats</p>}
                {chats?.map((chat) => (
                  <WorkChat key={chat.id} chat={chat} active={chat.id === active} onOpen={onOpen} />
                ))}
              </div>
            );
          })}
        </div>

        {recents.length > 0 && (
          <>
            <div className="mt-3 px-1.5 py-1 text-[10px] font-medium text-primary-500">Recents</div>
            <div className="flex flex-col gap-0.5">
              {recents.map((chat) => (
                <WorkChat key={chat.id} chat={chat} active={chat.id === active} onOpen={onOpen} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
