import { requireKitchen } from "@/lib/session";
import { NavBar } from "@/components/nav-bar";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { kitchen } = await requireKitchen();

  return (
    <div className="min-h-screen bg-background">
      <NavBar kitchenName={kitchen.name} />
      <main className="mx-auto max-w-5xl px-6 py-8">{children}</main>
    </div>
  );
}
