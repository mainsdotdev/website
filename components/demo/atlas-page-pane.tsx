import { Page, Playbooks } from "@/components/icons";

/**
 * An Atlas page open in a split pane: the release notes draft a Playbook
 * saved, after the app's page view: title and blocks, with the pane header
 * naming it.
 * A server component; it is static text.
 */

function Heading({ children }: { children: React.ReactNode }) {
  return <h4 className="mt-3.5 mb-1 text-[11px] font-semibold tracking-tight text-primary-50">{children}</h4>;
}

function Paragraph({ children }: { children: React.ReactNode }) {
  return <p className="mb-1.5 text-[10px] leading-4.5 text-primary-200">{children}</p>;
}

export function AtlasPagePane() {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 overflow-hidden px-6 pt-4">
        <Page className="size-6 text-primary-300" />
        <h3 className="mt-2 text-[17px] font-semibold tracking-tight text-primary-50">Mains 1.2 release notes</h3>
        <div className="mt-1 mb-3 flex items-center gap-1 text-[9px] text-primary-500">
          <Playbooks className="size-2.5" />
          <span>Saved by the Release notes playbook · Draft</span>
        </div>

        <Paragraph>
          Mains 1.2 introduces Playbooks, a canvas for turning recurring work into reusable
          workflows, and lets you keep up to three panes side by side.
        </Paragraph>

        <Heading>Work in side-by-side panes</Heading>
        <Paragraph>
          Open another chat in the current workspace, reopen an existing one beside yours, or
          add a terminal or browser tab. Each chat keeps its own draft and model settings.
        </Paragraph>
        <ul className="mb-1.5 list-disc space-y-0.5 pl-4 text-[10px] leading-4.5 text-primary-200">
          <li>Drag a pane by its grip to reorder it, or drag a divider to resize it.</li>
          <li>Minimize a pane to make room and bring it back from the title bar.</li>
        </ul>

        <Heading>Build a Playbook</Heading>
        <Paragraph>
          Start from a blank canvas or a template, connect an Entry to a Mate or a Run, and pause
          for an Approval before anything ships.
        </Paragraph>
      </div>
    </div>
  );
}
