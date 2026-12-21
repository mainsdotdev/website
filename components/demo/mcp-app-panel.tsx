import { cn } from "@/lib/utils";

/**
 * The app's MCP App panel (`mcp-app-panel.tsx`) expanded to fill the window,
 * for mockups. Expanded, it splits the way the app draws it: the app's tab and
 * controls move up into the title bar, and the document fills
 * the content area (`McpAppSurface`) with the chat floating over it.
 */

/** The app's document, on the content surface. Children float over it. */
export function McpAppSurface({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("relative min-h-0 min-w-0 flex-1 overflow-hidden rounded-2xl bg-(--demo-content)", className)}>
      {children}
    </div>
  );
}
