import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/session";
import { Button } from "@/components/ui/button";

const GITHUB_REPO =
  process.env.NEXT_PUBLIC_GITHUB_REPO ?? "https://github.com/Abdou2019/kitchen-saas";

export default async function MarketingPage() {
  const { user, kitchen } = await getCurrentSession();
  if (user && kitchen) redirect("/dashboard");
  if (user && !kitchen) redirect("/onboarding");

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-surface/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <span className="text-lg font-semibold text-foreground">Kitchen</span>
          <nav className="flex items-center gap-3 text-sm">
            <a
              href={GITHUB_REPO}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden font-medium text-muted hover:text-foreground sm:inline"
            >
              Open source
            </a>
            <Link href="/login" className="font-medium text-muted hover:text-foreground">
              Sign in
            </Link>
            <Link href="/signup">
              <Button size="sm">Start free trial</Button>
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-5xl px-6 py-16 sm:py-24">
          <p className="text-sm font-medium uppercase tracking-wide text-primary">
            Hotel &amp; restaurant management · F&amp;B costing
          </p>
          <h1 className="mt-4 max-w-2xl text-4xl font-semibold leading-tight text-foreground sm:text-5xl">
            Open-source recipe costing for kitchens that can&apos;t afford guessing margins.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
            Cost every dish from real ingredient prices, see suggested menu prices at your target margin, and flag
            underpriced items—built for independent restaurants, hotel F&amp;B, and chef-led operations. Self-host
            free on GitHub, or use our hosted version so you never touch servers.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link href="/signup">
              <Button size="lg">Try hosted Kitchen — 7-day free trial</Button>
            </Link>
            <a href={GITHUB_REPO} target="_blank" rel="noopener noreferrer">
              <Button size="lg" variant="secondary">
                View on GitHub
              </Button>
            </a>
          </div>
          <p className="mt-4 text-sm text-muted">
            AGPL-friendly core · Web + mobile · Same engine as paid tools like MarginEdge—without the lock-in.
          </p>
        </section>

        <section className="border-t border-border bg-surface">
          <p className="mx-auto max-w-5xl px-6 pt-12 text-center text-sm text-muted">
            You don&apos;t pay for open source—you pay for not running it yourself.
          </p>
          <div className="mx-auto grid max-w-5xl gap-10 px-6 py-12 sm:grid-cols-3">
            <div>
              <h2 className="text-lg font-semibold text-foreground">Self-host</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Clone the repo, connect Supabase (or your Postgres), run web and Expo mobile. Your data stays on your
                stack. Ideal for groups with an IT partner or consultant.
              </p>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">Hosted</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Sign up, add ingredients, price recipes in minutes. Backups, auth, and mobile sync included—same playbook
                as Inbox Zero and Rakazo: free code, paid convenience.
              </p>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">Roadmap (HRM)</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Banquet &amp; event menu costing, allergen rollups, menu-mix analytics (Star / Plowhorse / Puzzle /
                Dog)—already validated in your Etsy HORECA products and wired in{" "}
                <code className="rounded bg-border/50 px-1">ROADMAP.md</code>.
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-6 py-16">
          <h2 className="text-2xl font-semibold text-foreground">Why open source for hospitality?</h2>
          <ul className="mt-6 space-y-4 text-sm leading-relaxed text-muted">
            <li>
              <strong className="text-foreground">Broad appeal.</strong> Every restaurant and hotel outlet needs food
              cost control—not a niche CRM—so GitHub stars and &quot;MarginEdge alternative&quot; searches actually
              convert.
            </li>
            <li>
              <strong className="text-foreground">Community features.</strong> Contributors ship integrations (POS,
              PMS, invoice OCR) you won&apos;t have time to build solo.
            </li>
            <li>
              <strong className="text-foreground">Trust.</strong> Operators in MENA and EU want to see the math;
              `packages/shared` is tested and readable.
            </li>
          </ul>
          <p className="mt-8 text-sm text-muted">
            Full launch playbook:{" "}
            <code className="rounded bg-border/50 px-1">docs/open-source-playbook.md</code> in this repo.
          </p>
        </section>
      </main>

      <footer className="border-t border-border px-6 py-8 text-center text-xs text-muted">
        <Link href="/terms" className="underline hover:text-foreground">
          Terms
        </Link>
        {" · "}
        <Link href="/privacy" className="underline hover:text-foreground">
          Privacy
        </Link>
      </footer>
    </div>
  );
}