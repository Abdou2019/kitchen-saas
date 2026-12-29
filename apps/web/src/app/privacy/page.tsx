import Link from "next/link";

export const metadata = { title: "Privacy Policy — Kitchen" };

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <div className="mb-8 rounded-lg border border-amber-400/50 bg-amber-400/10 p-4 text-sm text-amber-900 dark:text-amber-200">
        <strong>Placeholder — not reviewed by a lawyer.</strong> This is a starting template, not real legal
        advice. Replace the bracketed sections with your actual details and have an actual lawyer review this
        before you charge anyone money or launch publicly — especially if you&apos;ll have users in the EU/UK
        (GDPR) or California (CCPA), which have specific requirements this draft doesn&apos;t attempt to cover.
      </div>

      <h1 className="text-2xl font-semibold text-foreground">Privacy Policy</h1>
      <p className="mt-1 text-sm text-muted">Last updated: [date]</p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-foreground">
        <section>
          <h2 className="mb-2 text-lg font-semibold">1. What we collect</h2>
          <p>
            When you create an account, we collect your email address and password (handled securely by our
            authentication provider, Supabase — we never see or store your password in plain text). When you
            use the Service, we store the kitchen, ingredient, and recipe data you enter, including costs and
            pricing you choose to record.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold">2. How we use it</h2>
          <p>
            We use your data solely to provide the Service to you: storing your recipes and ingredients,
            calculating costs, and displaying your dashboard. We don&apos;t sell your data or share it with
            advertisers.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold">3. Where it&apos;s stored</h2>
          <p>
            Your data is stored in a Postgres database hosted by Supabase, our database and authentication
            provider. [Placeholder — note the hosting region if this matters for your users, e.g. &quot;hosted
            in [region]&quot;.]
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold">4. Third parties</h2>
          <p>
            We use Supabase for authentication and data storage. We don&apos;t currently use any analytics,
            advertising, or tracking third parties. [Update this section if you add analytics, payment
            processing (e.g. Stripe), or any other third-party service later.]
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold">5. Data retention and deletion</h2>
          <p>
            We retain your data for as long as your account is active. To request deletion of your account
            and all associated data, contact [support email]. [Placeholder — build a self-serve delete option
            if you need to comply with GDPR/CCPA deletion-request timelines.]
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold">6. Your rights</h2>
          <p>
            You can request a copy of your data or ask us to delete it at any time by contacting [support
            email]. Depending on where you live, you may have additional rights under laws like GDPR or CCPA.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold">7. Cookies</h2>
          <p>
            We use a small number of cookies required to keep you signed in (authentication session cookies).
            We don&apos;t use tracking or advertising cookies.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold">8. Children&apos;s privacy</h2>
          <p>The Service is intended for business use and is not directed at children under 16.</p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold">9. Changes to this policy</h2>
          <p>We may update this policy from time to time and will post the updated version here.</p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold">10. Contact</h2>
          <p>Questions about this policy? Contact [support email].</p>
        </section>
      </div>

      <Link href="/" className="mt-10 inline-block text-sm font-medium text-primary hover:underline">
        ← Back to Kitchen
      </Link>
    </div>
  );
}
