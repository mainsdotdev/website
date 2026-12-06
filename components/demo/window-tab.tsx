import { cn } from "@/lib/utils";

/**
 * A title-bar tab using the desktop app's rectangular style.
 */
export function WindowTab({
  icon,
  title,
  active = true,
  onClick,
  tab,
  trailing,
  className,
}: {
  icon: React.ReactNode;
  title: string;
  active?: boolean;
  onClick?: () => void;
  tab?: { id: string; panelId: string };
  trailing?: React.ReactNode;
  className?: string;
}) {
  const Tag = onClick ? "button" : "div";

  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      id={tab?.id}
      role={tab ? "tab" : undefined}
      aria-controls={tab?.panelId}
      aria-selected={tab ? active : undefined}
      aria-pressed={onClick && !tab ? active : undefined}
      className={cn(
        "flex min-h-7 w-40 min-w-0 items-center gap-1.5 rounded-[10px] py-1.5 pr-5 pl-2.5 text-left",
        active ? "bg-(--demo-tab-active) text-primary-100" : "text-primary-400",
        onClick && !active && "hover:bg-(--demo-tab-active)/50 hover:text-primary-200",
        onClick && "cursor-pointer transition-colors motion-reduce:transition-none",
        className
      )}
    >
      {icon}
      <span className="truncate text-[10px] font-medium tracking-tight">{title}</span>
      {trailing}
    </Tag>
  );
}
