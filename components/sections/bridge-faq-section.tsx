import Link from "next/link";
import styles from "@/components/sections/bridge-faq-section.module.css";
import { FaqHashOpener } from "@/components/sections/faq-hash-opener";
import { BRIDGE_PLAN, MAINS_DOCS_URL } from "@/lib/constants";
import { cn } from "@/lib/utils";

type Question = { id: string; question: string; answer: string };

// Every question has an id, so a link like /bridge#recovery-code opens it.
const GROUPS: { id: string; title: string; questions: Question[] }[] = [
  {
    id: "faq-getting-started",
    title: "Getting started",
    questions: [
      {
        id: "join-beta",
        question: "How do I join the beta?",
        answer: "Choose Bridge in the Mains sidebar and sign in with your email or GitHub. Signing in is your request; there’s nothing else to fill in.",
      },
      {
        id: "after-sign-in",
        question: "What happens after I sign in?",
        answer: "Your account is on the list. We’re letting people in in small groups, and Bridge starts syncing as soon as your access is approved. Until then, your chats and pages stay on your computer.",
      },
      {
        id: "agents-in-cloud",
        question: "Does Bridge run my agents in the cloud?",
        answer: "No. Your agents, terminals, and files stay on the computer that runs them. Bridge only carries encrypted copies of your Atlas pages and chats between your devices.",
      },
      {
        id: "phone",
        question: "Do I need Bridge to use Mains on my phone?",
        answer: "No. The iPhone app connects to one of your computers and shows what’s on it. With Bridge, that includes the chats and pages synced from your other computers.",
      },
    ],
  },
  {
    id: "faq-syncing",
    title: "Syncing",
    questions: [
      {
        id: "continue-chat",
        question: "Can I continue a chat on another computer?",
        answer: "Every chat is there to read on all your computers. To reply, take over with remote control, which connects you to the computer it runs on. Picking a chat up without that computer is coming in a later version. Atlas pages already go everywhere: edit them on any computer.",
      },
      {
        id: "page-conflicts",
        question: "What happens if two devices edit the same page?",
        answer: "Mains keeps both versions. Pick the one you want, and the page’s history keeps the other.",
      },
      {
        id: "files",
        question: "Do files sync too?",
        answer: `Yes. Images, documents, and attachments up to ${BRIDGE_PLAN.maxFileSize} sync, and download when you open them. Larger files stay on the computer that made them.`,
      },
      {
        id: "what-doesnt-sync",
        question: "What doesn’t sync?",
        answer: "Agent sign-ins, connections, and tokens stay on each computer, as do projects you keep local.",
      },
      {
        id: "local-only-projects",
        question: "Does turning off sync for a project remove it from my other devices?",
        answer: "No. Its new chats and changes stay on this computer from then on, but copies that already synced stay where they are.",
      },
    ],
  },
  {
    id: "faq-privacy",
    title: "Privacy and devices",
    questions: [
      {
        id: "what-we-see",
        question: "What can Mains see?",
        answer: "Your account email, your devices’ names and when they were last online, how much storage you use, and when things change. That’s what it takes to deliver your data to the right devices. We can’t see your chats, your pages and their history, your files or their names, or your account key and recovery code.",
      },
      {
        id: "add-device",
        question: "How do I add another computer?",
        answer: "Sign in to Bridge on it, and it shows a code. Type that code on a computer you already use, and it gives you a join code to type on the new one. If your other computers aren’t around, use your recovery code instead.",
      },
      {
        id: "recovery-code",
        question: "What if I lose my recovery code?",
        answer: "If you still have a signed-in device, create a new code in Bridge. If you lose every device and the code, your encrypted data can’t be recovered, not even by us.",
      },
    ],
  },
  {
    id: "faq-account",
    title: "Plan",
    questions: [
      {
        id: "storage-or-subscription",
        question: "What happens if I run out of storage or my subscription ends?",
        answer: "You can still read everything and open files that already synced. New changes wait on your computer and sync once you have room again or renew.",
      },
    ],
  },
];

/** A plus whose vertical stroke folds away while its answer is open. */
function ToggleIcon() {
  return (
    <span
      aria-hidden
      className="relative mt-1.5 size-3.5 shrink-0 text-primary-500 transition-colors group-open:text-primary-200 group-hover/summary:text-primary-200"
    >
      <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-current" />
      <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-current transition-transform duration-200 group-open:scale-y-0 motion-reduce:transition-none" />
    </span>
  );
}

const LINK =
  "text-primary-100 underline decoration-primary-600 underline-offset-4 transition-colors hover:decoration-primary-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400";

export function BridgeFaqSection() {
  return (
    <section aria-labelledby="bridge-faq-title" className="mx-auto max-w-208 px-4 pt-20 pb-24 sm:px-8 sm:pt-28 sm:pb-36">
      <FaqHashOpener />
      <h2 id="bridge-faq-title" className="text-3xl leading-[1.1] tracking-tight text-primary-50 sm:text-4xl">
        Questions
      </h2>

      <div className="mt-10 flex flex-col gap-10 sm:mt-12">
        {GROUPS.map((group) => (
          <div key={group.id} id={group.id} className="scroll-mt-28">
            <h3 className="mb-1.5 text-sm text-primary-500">{group.title}</h3>
            {group.questions.map(({ id, question, answer }) => (
              <details
                key={id}
                id={id}
                // One answer open at a time.
                name="bridge-faq"
                className={cn("group scroll-mt-28", styles.item)}
              >
                <summary className="group/summary flex cursor-pointer list-none items-start justify-between gap-6 rounded-md py-2.5 text-base text-primary-200 transition-colors hover:text-primary-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400 group-open:text-primary-50 sm:text-lg [&::-webkit-details-marker]:hidden">
                  {question}
                  <ToggleIcon />
                </summary>
                <p className="max-w-2xl pr-10 pb-5 text-base leading-relaxed text-pretty text-primary-400">{answer}</p>
              </details>
            ))}
          </div>
        ))}
      </div>

      <p className="mt-12 text-base text-primary-400">
        Something else? <Link href="/support" className={LINK}>Contact support</Link> or{" "}
        <a href={MAINS_DOCS_URL} className={LINK}>read the docs</a>.
      </p>
    </section>
  );
}
