import { requireBakery } from "@/lib/session";
import { NavBar } from "@/components/nav-bar";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { bakery } = await requireBakery();

  return (
    <div className="min-h-screen bg-background">
      <NavBar bakeryName={bakery.name} />
      <main className="mx-auto max-w-5xl px-6 py-8">{children}</main>
    </div>
  );
}
