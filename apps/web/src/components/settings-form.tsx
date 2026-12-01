"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { Kitchen } from "@kitchen/shared";
import { updateKitchen } from "@kitchen/shared";
import { createClient } from "@/lib/supabase/client";
import { COMMON_CURRENCIES, OTHER_CURRENCIES } from "@/lib/currencies";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

export function SettingsForm({ kitchen }: { kitchen: Kitchen }) {
  const router = useRouter();
  const [name, setName] = useState(kitchen.name);
  const [currency, setCurrency] = useState(kitchen.currency);
  const [defaultOverheadPercent, setDefaultOverheadPercent] = useState(
    kitchen.defaultOverheadPercent.toString(),
  );
  const [defaultLaborHourlyRate, setDefaultLaborHourlyRate] = useState(
    kitchen.defaultLaborHourlyRate.toString(),
  );
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setSaved(false);

    const supabase = createClient();
    try {
      await updateKitchen(supabase, {
        ...kitchen,
        name,
        currency,
        defaultOverheadPercent: Number(defaultOverheadPercent) || 0,
        defaultLaborHourlyRate: Number(defaultLaborHourlyRate) || 0,
      });
      setSaved(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <form onSubmit={handleSubmit} className="max-w-md space-y-4">
        <div>
          <Label htmlFor="name">Kitchen name</Label>
          <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="currency">Currency</Label>
          <Select id="currency" value={currency} onChange={(e) => setCurrency(e.target.value)}>
            <optgroup label="Common">
              {COMMON_CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </optgroup>
            <optgroup label="All currencies">
              {OTHER_CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </optgroup>
          </Select>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="defaultOverheadPercent">Default overhead %</Label>
            <Input
              id="defaultOverheadPercent"
              type="number"
              min="0"
              step="any"
              value={defaultOverheadPercent}
              onChange={(e) => setDefaultOverheadPercent(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="defaultLaborHourlyRate">Default labor rate ({currency}/hr)</Label>
            <Input
              id="defaultLaborHourlyRate"
              type="number"
              min="0"
              step="any"
              value={defaultLaborHourlyRate}
              onChange={(e) => setDefaultLaborHourlyRate(e.target.value)}
            />
          </div>
        </div>
        {error && <p className="text-sm text-danger">{error}</p>}
        {saved && !error && <p className="text-sm text-success">Saved.</p>}
        <Button type="submit" disabled={loading}>
          {loading ? "Saving…" : "Save settings"}
        </Button>
      </form>
    </Card>
  );
}
