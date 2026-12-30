"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [confirmationSent, setConfirmationSent] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    if (data.session) {
      router.push("/onboarding");
      router.refresh();
      return;
    }

    // Confirm email off but no session — usually an account that already exists from an earlier signup.
    const identities = data.user?.identities ?? [];
    if (data.user && identities.length === 0) {
      setError(
        "This email is already registered. Sign in below, or delete the user in Supabase → Authentication → Users, then sign up again.",
      );
      setLoading(false);
      return;
    }

    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (signInData.session) {
      router.push("/onboarding");
      router.refresh();
      return;
    }

    if (signInError) {
      setError(signInError.message);
      setLoading(false);
      return;
    }

    // Confirm email still enabled on the Supabase project (or wrong project in .env.local).
    setConfirmationSent(true);
    setLoading(false);
  }

  if (confirmationSent) {
    return (
      <Card className="space-y-3">
        <p className="text-sm text-foreground">
          Supabase did not start a session for <span className="font-medium">{email}</span>. That usually means{" "}
          <strong className="font-medium">Confirm email</strong> is still on for this project, or{" "}
          <code className="rounded bg-border/50 px-1">.env.local</code> points at a different Supabase project than
          the one you edited in the dashboard.
        </p>
        <p className="text-sm text-muted">
          Fix: Authentication → Providers → Email → confirm email <strong>off</strong>, delete this user under
          Authentication → Users, then sign up again. Or{" "}
          <Link href="/login" className="font-medium text-primary hover:underline">
            sign in
          </Link>{" "}
          if the account already exists.
        </p>
        <button
          type="button"
          className="text-sm font-medium text-primary hover:underline"
          onClick={() => setConfirmationSent(false)}
        >
          Try sign-up again
        </button>
      </Card>
    );
  }

  return (
    <Card>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
          />
        </div>
        {error && <p className="text-sm text-danger">{error}</p>}
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Creating account…" : "Create account"}
        </Button>
      </form>
      <p className="mt-4 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </Card>
  );
}
