import Link from "next/link";

export const metadata = { title: "Terms of Service — Kitchen" };

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <div className="mb-8 rounded-lg border border-amber-400/50 bg-amber-400/10 p-4 text-sm text-amber-900 dark:text-amber-200">
        <strong>Placeholder — not reviewed by a lawyer.</strong> This is a starting template, not real legal
        advice. Replace the bracketed sections with your actual business details and have an actual lawyer
        review this before you charge anyone money or launch publicly.
      </div>

      <h1 className="text-2xl font-semibold text-foreground">Terms of Service</h1>
      <p className="mt-1 text-sm text-muted">Last updated: [date]</p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-foreground">
        <section>
          <h2 className="mb-2 text-lg font-semibold">1. Acceptance of terms</h2>
          <p>
            By creating an account or using Kitchen (&quot;the Service&quot;), operated by [Your Company Name]
            (&quot;we&quot;, &quot;us&quot;), you agree to these Terms of Service. If you don&apos;t agree,
            don&apos;t use the Service.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold">2. What the Service does</h2>
          <p>
            Kitchen helps you record ingredient costs and recipes and calculates suggested pricing based on
            the numbers you enter. All cost breakdowns and price suggestions are only as accurate as the data
            you provide — we don&apos;t verify your ingredient prices, and you&apos;re responsible for
            checking that the numbers match reality before relying on them for business decisions.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold">3. Your account</h2>
          <p>
            You&apos;re responsible for keeping your login credentials secure and for all activity under your
            account. You must provide accurate information when signing up.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold">4. Acceptable use</h2>
          <p>
            Don&apos;t use the Service to store or transmit unlawful content, attempt to access other
            users&apos; data, or interfere with the Service&apos;s normal operation.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold">5. Subscription and fees</h2>
          <p>
            [Placeholder — describe your pricing plan(s), billing cycle, and refund policy here once your
            monetization model is finalized. If the Service is currently free, say so explicitly.]
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold">6. Your data</h2>
          <p>
            You own the ingredient, recipe, and kitchen data you enter into the Service. You can export or
            delete it at any time by [describe the actual export/delete mechanism once built, or contact
            support@[yourdomain] in the meantime].
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold">7. Termination</h2>
          <p>
            You may stop using the Service and delete your account at any time. We may suspend or terminate
            accounts that violate these terms.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold">8. Disclaimer of warranties</h2>
          <p>
            The Service is provided &quot;as is&quot; without warranties of any kind. We don&apos;t guarantee
            the Service will be uninterrupted, error-free, or that cost calculations will be accurate for
            your specific business.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold">9. Limitation of liability</h2>
          <p>
            To the maximum extent permitted by law, [Your Company Name] is not liable for indirect,
            incidental, or consequential damages arising from your use of the Service, including business
            decisions made based on cost or pricing calculations.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold">10. Changes to these terms</h2>
          <p>
            We may update these terms from time to time. Continued use of the Service after changes means
            you accept the updated terms.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold">11. Governing law</h2>
          <p>[Placeholder — specify the jurisdiction whose laws govern these terms.]</p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold">12. Contact</h2>
          <p>Questions about these terms? Contact [support email].</p>
        </section>
      </div>

      <Link href="/" className="mt-10 inline-block text-sm font-medium text-primary hover:underline">
        ← Back to Kitchen
      </Link>
    </div>
  );
}
