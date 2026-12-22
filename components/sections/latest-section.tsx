import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import { releaseArt } from "@/components/release-art";
import type { Post } from "@/lib/types";

/*
 * "Stay in the loop": the newest release notes, laid out like Linear's news.
 * There are no cards around them, only a picture on a flat panel with the
 * title, a line about it, and the date below. Mains ships every week or two,
 * so the releases are the news.
 */

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export function LatestSection({ posts }: { posts: readonly Post[] }) {
  if (posts.length === 0) return null;

  return (
    <section aria-labelledby="latest-title" className="mx-auto max-w-[73.5rem] px-4 py-20 sm:px-8 sm:py-28">
      <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="latest-title" className="text-3xl leading-[1.1] tracking-tight text-primary-50 sm:text-4xl">
            Stay in the loop
          </h2>
          <p className="mt-3 text-base leading-relaxed text-primary-400">A new release every week or two.</p>
        </div>
        <Link
          href="/changelog"
          className="group flex shrink-0 items-center gap-1.5 rounded-sm py-1.5 text-sm text-primary-300 transition-colors hover:text-primary-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-500"
        >
          All releases
          <ArrowRight aria-hidden className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>

      <ul className="mt-10 grid grid-cols-1 gap-x-5 gap-y-12 sm:mt-12 md:grid-cols-3 lg:gap-x-7">
        {posts.map((post) => (
          <li key={post.slug}>
            <Link
              href={post.url}
              className="group flex h-full flex-col rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-500"
            >
              <div className="relative aspect-video overflow-hidden rounded-xl bg-primary-50/3 transition-colors group-hover:bg-primary-50/5">
                {releaseArt(post.version) ??
                  (post.image ? (
                    <Image
                      src={post.image}
                      alt=""
                      fill
                      sizes="(min-width: 768px) 33vw, 100vw"
                      className="object-cover"
                    />
                  ) : (
                    // No artwork: the version number, set large.
                    <span className="absolute inset-0 flex items-center justify-center text-5xl tracking-tight text-primary-500">
                      {post.version?.replace(/\.0$/, "") ?? "Mains"}
                    </span>
                  ))}
              </div>
              <h3 className="mt-5 text-lg leading-snug text-balance text-primary-50">{post.title}</h3>
              <p className="mt-1.5 line-clamp-2 text-base leading-snug text-primary-400">{post.description}</p>
              <p className="mt-auto pt-5 text-sm text-primary-500">
                {post.version ? `Mains ${post.version} · ` : ""}
                {dateFormatter.format(new Date(post.date))}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
