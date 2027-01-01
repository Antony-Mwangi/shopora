import { redirect } from "next/navigation";
import DashboardShell from "@/components/DashboardShell";
import {
  getAuthenticatedUserId,
  getAuthContext,
} from "@/lib/auth";

export const instant = false;

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const userId = await getAuthenticatedUserId();
  if (!userId) {
    redirect("/login");
  }

  const context = await getAuthContext();
  if (!context) {
    redirect("/onboarding");
  }
  return (
    <DashboardShell
      shopName={context.shop.name}
      userName={context.user.name}
    >
      {children}
    </DashboardShell>
  );
}
