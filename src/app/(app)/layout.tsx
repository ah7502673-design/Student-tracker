import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/server/auth";
import { ensureDefaultCategories } from "@/lib/server/categories.service";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { MobileNav } from "@/components/layout/mobile-nav";
import { CurrencyProvider } from "@/components/providers/currency-provider";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  // Cheap no-op after the first call; guarantees a fresh account always has
  // a sensible starter set of categories before it hits any page.
  await ensureDefaultCategories(user.id);

  return (
    <CurrencyProvider currency={user.currency}>
      <div className="flex min-h-screen w-full">
        <Sidebar />
        <div className="flex min-h-screen flex-1 flex-col">
          <Topbar name={user.name} email={user.email} />
          <main className="flex-1 px-4 pb-20 pt-6 sm:px-6 lg:pb-6">
            <div className="mx-auto w-full max-w-7xl">{children}</div>
          </main>
        </div>
        <MobileNav />
      </div>
    </CurrencyProvider>
  );
}
