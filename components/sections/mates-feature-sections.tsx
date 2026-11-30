import Image from "next/image";
import type { CSSProperties } from "react";
import { UserTurn } from "@/components/demo/chat-turn";
import { CHECKOUT_REVIEW_SKILL, MATE_GROUPS, RELEASE_MATES, type Mate } from "@/components/demo/mates-demo-data";
import { Brain, Chat, Clock, Connect, Document, Edit, FolderGit, Notes, Pr, Sparkles } from "@/components/icons";
import { SectionHeader } from "@/components/section-header";

const [scout, quill, orbit] = RELEASE_MATES;

const ASSIGNMENTS = [
  { mate: scout, title: "Flag the duplicate-charge risk", detail: "1 finding with a suggested regression test" },
  { mate: quill, title: "Draft the checkout release note", detail: "Linked to the payment retry fix" },
  { mate: orbit, title: "Check the merge status for Friday’s recap", detail: "Fridays at 4 PM" },
] as const;

const REVIEW_STEPS = [
  "Check payment retries and timeouts.",
  "Link each finding to the relevant file in the PR diff.",
  "Suggest a regression test for each finding.",
];

const SCOUT_SETUP = [
  { label: "Instructions", example: "Review checkout changes before merge and flag anything that could break payments.", Icon: Edit, accent: scout.accent, ink: scout.ink },
  { label: "Skills", example: `Attach ${CHECKOUT_REVIEW_SKILL} to give Scout a checklist for every checkout review.`, Icon: Sparkles, accent: quill.accent, ink: quill.ink },
  { label: "Memory", example: "Remember the team’s sign-off rule. The payment retry test must pass before checkout changes merge.", Icon: Brain, accent: orbit.accent, ink: orbit.ink },
];

const SETUP_AVATARS = MATE_GROUPS.flatMap<Mate>(({ mates }) => mates);

const HANDOFFS = [
  { title: "Work in the source project", description: "Mention a Mate in a Code chat and point it to the files or changes you want reviewed.", Icon: FolderGit },
  { title: "Delegate within a team", description: "Mates on the same team can hand off an assignment along with their findings or draft.", Icon: Connect },
  { title: "Step in when needed", description: "Open an assignment to answer a question, review an approval request, or pick up the result.", Icon: Chat },
];

const ROUTINES = [
  { title: "Weekly release recap", trigger: "Fridays at 4 PM", mode: "Work", state: "Active" },
  { title: "Review open pull requests", trigger: "Mondays at 9 AM", mode: "Code", state: "Active" },
  { title: "Draft checkout release notes", trigger: "Webhook on successful deployment", mode: "Work", state: "Dev build" },
];

const MEMORIES = [
  { title: "Launch copy", scope: "Team memory · Kept in context", note: "Lead with what changed for the user. Link to the changelog for the details." },
  { title: "Checkout reviews", scope: "Private note · Scout", note: "Check retries and timeouts before signing off." },
];

const SECTION_TITLE = "max-w-4xl leading-tight text-primary-50";
const SECTION_DESCRIPTION = "mt-1 max-w-2xl text-lg leading-relaxed sm:text-xl";

export function MatesFeatureSections() {
  return (
    <div className="relative mx-auto max-w-304 px-5 sm:px-8">
      <section id="mate-skills" aria-label="Mate skills" className="grid scroll-mt-28 items-center gap-8 pt-12 pb-24 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] lg:gap-16 lg:pt-20 lg:pb-32">
        <SectionHeader
          layout="column"
          title="Give each Mate its own skills."
          description="Teach a Mate a workflow once and reuse it on future assignments. Create a skill in chat, add one from your library, or import a SKILL.md file."
          titleClassName={SECTION_TITLE}
          descriptionClassName={SECTION_DESCRIPTION}
        />

        <figure
          aria-label="Saving Scout’s checkout review checklist as a skill"
          style={{ "--mate-accent": scout.accent, "--mate-ink": scout.ink } as CSSProperties}
          className="glass-card min-w-0 rounded-4xl p-4 sm:p-6"
        >
          <figcaption className="flex items-center gap-2.5 text-sm">
            <Image src={scout.avatar} width={36} height={36} alt="" unoptimized className="size-9 shrink-0 object-contain" />
            <div>
              <p className="font-medium text-primary-100">{scout.name}</p>
              <p className="text-xs text-primary-400">{scout.result}</p>
            </div>
          </figcaption>
          <div className="mt-4 grid gap-3">
            <UserTurn className="bg-[color-mix(in_srgb,var(--mate-accent)_13%,var(--demo-content))] px-3.5 py-2 text-sm text-(--mate-ink)">
              <span className="sr-only">You: </span>Save this review checklist as a skill.
            </UserTurn>
            <div className="rounded-2xl bg-(--demo-content) p-3.5 glass-outline sm:p-4">
              <div className="flex items-start gap-2.5">
                <Document aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-(--mate-ink)" />
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-primary-100">{CHECKOUT_REVIEW_SKILL}</h3>
                  <p className="mt-0.5 text-xs text-primary-400">SKILL.md · Assigned to {scout.name}</p>
                </div>
              </div>
              <ol className="mt-3 list-decimal space-y-1.5 border-t border-primary-50/8 pt-3 pl-5 text-sm leading-relaxed text-primary-200 marker:text-primary-400">
                {REVIEW_STEPS.map((step) => <li key={step} className="pl-1">{step}</li>)}
              </ol>
            </div>
          </div>
        </figure>
      </section>

      <section aria-label="Working with Mates" className="pb-28 lg:pb-36">
        <SectionHeader
          layout="column"
          title="Bring a Mate into the conversation."
          description="Assign a task directly, @mention a Mate in Code or Work, or start a voice chat with a Codex Mate."
          className="md:items-center md:text-center"
          titleClassName={`${SECTION_TITLE} text-balance`}
          descriptionClassName={SECTION_DESCRIPTION}
        />

        <figure className="mt-8 sm:mt-10">
          <figcaption className="flex w-fit items-center gap-2 rounded-full bg-primary-50/6 px-3.5 py-2 text-sm font-medium text-primary-100 md:mx-auto">
            <Pr aria-hidden="true" className="size-4 text-primary-400" />
            {scout.result}
          </figcaption>
          <ol role="list" className="mt-6 grid md:mt-8 md:grid-cols-3">
            {ASSIGNMENTS.map(({ title, mate, detail }) => (
              <li
                key={mate.name}
                style={{ "--assignment-accent": mate.accent, "--assignment-ink": mate.ink } as CSSProperties}
                className="relative isolate grid grid-cols-[3.5rem_minmax(0,1fr)] items-start gap-x-4 pb-6 last:pb-0 before:pointer-events-none before:absolute before:top-7 before:-bottom-7 before:left-7 before:w-px before:bg-primary-50/15 last:before:hidden md:grid-cols-1 md:grid-rows-[auto_1fr] md:justify-items-center md:gap-y-4 md:px-5 md:pb-0 md:text-center md:before:bottom-auto md:before:left-1/2 md:before:h-px md:before:w-full"
              >
                <div className="relative grid size-14 place-items-center rounded-2xl border border-[color:color-mix(in_srgb,var(--assignment-accent)_30%,var(--demo-content))] bg-[color-mix(in_srgb,var(--assignment-accent)_12%,var(--demo-content))]">
                  <Image src={mate.avatar} width={44} height={44} alt="" unoptimized className="size-11 object-contain" />
                </div>
                <div className="flex min-w-0 flex-col items-start gap-y-1.5 md:items-center md:self-stretch">
                  <p className="text-sm font-semibold text-(--assignment-ink)">{mate.name}</p>
                  <h3 className="text-base leading-snug font-medium text-balance text-primary-100 sm:text-lg">{title}</h3>
                  <p className="text-sm leading-relaxed text-primary-400">{detail}</p>
                  <span className="mt-1 rounded-full bg-primary-50/6 px-2.5 py-1 text-xs font-medium text-primary-200 md:mt-auto">{mate.status}</span>
                </div>
              </li>
            ))}
          </ol>

          <ul role="list" aria-label="Project access, delegation, and approvals" className="mt-7 grid divide-y divide-primary-50/8 rounded-2xl border border-primary-50/8 bg-primary-50/4 md:mt-9 md:grid-cols-3 md:divide-x md:divide-y-0">
            {HANDOFFS.map(({ title, description, Icon }) => (
              <li key={title} className="min-w-0 p-4 md:text-center lg:px-6 lg:py-5">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-primary-100 md:justify-center">
                  <Icon aria-hidden="true" className="size-4 shrink-0 text-primary-400" />
                  {title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-primary-400 md:mx-auto md:max-w-72">{description}</p>
              </li>
            ))}
          </ul>
        </figure>
      </section>

      <section aria-label="Memory and routines" className="pb-28 lg:pb-36">
        <SectionHeader
          layout="column"
          title="Keep the context for next time."
          description="Save the decisions your team keeps coming back to. Give recurring work a routine."
          titleClassName={SECTION_TITLE}
          descriptionClassName={SECTION_DESCRIPTION}
        />
        <div className="mt-10 grid gap-4 sm:mt-14 sm:gap-5 md:grid-cols-2">
          <article className="glass-card rounded-4xl p-6 sm:p-7 lg:p-8">
            <Notes aria-hidden="true" className="mb-5 size-7 text-primary-400" />
            <h3 className="text-xl font-semibold tracking-tight text-primary-50">Private and team memory</h3>
            <p className="mt-3 text-base leading-relaxed text-primary-300 sm:text-lg">
              Keep a note private to one Mate or share it with the team. Pin a decision to keep it in context for new assignments.
            </p>
            <ul className="mt-6 divide-y divide-primary-50/8 border-t border-primary-50/8">
              {MEMORIES.map(({ title, scope, note }) => (
                <li key={title} className="pt-4 pb-3 last:pb-0">
                  <p className="text-xs text-primary-400">{scope}</p>
                  <p className="mt-1 text-sm font-medium text-primary-100">{title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-primary-300">{note}</p>
                </li>
              ))}
            </ul>
          </article>

          <article className="glass-card rounded-4xl p-6 sm:p-7 lg:p-8">
            <Clock aria-hidden="true" className="mb-5 size-7 text-primary-400" />
            <h3 className="text-xl font-semibold tracking-tight text-primary-50">Mate routines</h3>
            <p className="mt-3 text-base leading-relaxed text-primary-300 sm:text-lg">
              Schedule a task in Work or a Code workspace, run it on demand, and open the last run’s chat to follow up. In development builds, a webhook can also start a routine when an external event arrives.
            </p>
            <ul className="mt-6 divide-y divide-primary-50/8 border-t border-primary-50/8">
              {ROUTINES.map(({ title, trigger, mode, state }) => (
                <li key={title} className="flex items-center justify-between gap-3 py-4 last:pb-0">
                  <div>
                    <p className="text-sm font-medium text-primary-100">{title}</p>
                    <p className="mt-1 text-xs text-primary-400">{trigger} · {mode}</p>
                  </div>
                  <span className="shrink-0 text-xs text-primary-400">{state}</span>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      <section aria-label="Create your first Mate" className="pb-28 lg:pb-36">
        <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-12">
          <SectionHeader
            layout="column"
            title="Create your first Mate."
            description="Open Mates in the sidebar and select New mate. Choose a name, model, and avatar, then use Scout’s profile as a starting point for your own setup."
            titleClassName={SECTION_TITLE}
            descriptionClassName={SECTION_DESCRIPTION}
          />
          <div aria-hidden="true" className="grid w-full max-w-80 grid-cols-6 gap-2.5 lg:w-auto lg:grid-cols-3 lg:gap-3">
            {SETUP_AVATARS.map(({ name, avatar, accent }) => (
              <div
                key={name}
                style={{ "--avatar-accent": accent } as CSSProperties}
                className="grid aspect-square min-w-0 place-items-center rounded-xl border border-[color:color-mix(in_srgb,var(--avatar-accent)_30%,var(--demo-content))] bg-[color-mix(in_srgb,var(--avatar-accent)_13%,var(--demo-content))] lg:w-18 lg:rounded-2xl"
              >
                <Image src={avatar} width={64} height={64} alt="" unoptimized className="size-4/5 object-contain" />
              </div>
            ))}
          </div>
        </div>
        <dl className="mt-8 grid gap-3 sm:grid-cols-3 sm:gap-4">
          {SCOUT_SETUP.map(({ label, example, Icon, accent, ink }) => (
            <div
              key={label}
              style={{ "--setup-ink": ink, "--glass-tint": `color-mix(in srgb, ${accent} 7%, var(--glass-fill-card))` } as CSSProperties}
              className="glass-card rounded-2xl p-4 sm:p-5"
            >
              <dt className="flex items-center gap-2 font-medium text-primary-100">
                <Icon aria-hidden="true" className="size-4 shrink-0 text-(--setup-ink)" />
                {label}
              </dt>
              <dd className="mt-2 text-sm leading-relaxed text-primary-400">{example}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
