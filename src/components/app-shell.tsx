import Link from "next/link";
import { ReactNode } from "react";

const links = [
  ["Home", "/"],
  ["Watch", "/watch"],
  ["Read", "/read"],
  ["Games", "/games"],
  ["Progress", "/progress"],
] as const;

const moreLinks = [
  ["Dashboard", "/dashboard"],
  ["Skill Tree", "/skill-tree"],
  ["Lessons", "/lessons"],
  ["Review", "/review"],
  ["Homework", "/homework"],
  ["Settings", "/settings"],
] as const;

export function AppShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_8%_5%,#619B8A30,transparent_30%),radial-gradient(circle_at_92%_10%,#A1C1812A,transparent_30%),#233D4D] text-zinc-100">
      <main className="mx-auto w-full max-w-md px-4 pb-28 pt-4 md:max-w-3xl lg:max-w-6xl lg:px-6">
        <section className="rounded-2xl border border-[#619B8A88] bg-[#1f3543] p-4 shadow-lg">
          <p className="text-xs uppercase tracking-[0.2em] text-[#FCCA46]">Czech Platform</p>
          <h1 className="mt-1 text-2xl font-bold">{title}</h1>
        </section>

        <section className="mt-4 space-y-4 rounded-2xl border border-[#619B8A66] bg-[#1f3543d9] p-4">
          {children}
        </section>

        <section className="mt-4 rounded-2xl border border-[#619B8A66] bg-[#233D4Daa] p-3">
          <p className="mb-2 text-xs uppercase tracking-[0.18em] text-[#FCCA46]">More sections</p>
          <div className="grid grid-cols-2 gap-2 text-sm md:grid-cols-3 lg:grid-cols-6">
            {moreLinks.map(([label, href]) => (
              <Link key={href} href={href} className="rounded-lg border border-[#619B8A66] bg-[#1f3543] px-3 py-2 text-zinc-200 hover:border-[#FCCA46] hover:text-[#FCCA46]">
                {label}
              </Link>
            ))}
          </div>
        </section>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 border-t border-[#619B8A66] bg-[#1a2e3aee] backdrop-blur">
        <div className="mx-auto grid w-full max-w-md grid-cols-5 gap-1 p-2 text-center text-xs md:max-w-3xl lg:max-w-6xl">
          {links.map(([label, href]) => (
            <Link
              key={href}
              href={href}
              className="rounded-lg px-2 py-2 text-zinc-200 hover:bg-[#233D4D] hover:text-[#FCCA46]"
            >
              {label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
