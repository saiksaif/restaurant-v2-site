import type { Metadata } from "next";
import { cookies } from "next/headers";
import { getBranches, getPublicSiteConfig } from "../lib/api";
import { OrderAvailabilityProvider } from "../components/OrderAvailability";

export const metadata: Metadata = {
  title: "Order Online",
  description: "Review your cart and place a Heera Chargha delivery or pickup order online.",
  alternates: { canonical: "/order" },
};

export default async function OrderLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const cookieStore = await cookies();
  const branches = await getBranches().catch(() => null);
  const cookieBranchSlug = cookieStore.get("public_branch_slug")?.value;
  const selectedBranch = branches?.find((branch) => branch.slug === cookieBranchSlug) || null;
  const config = await getPublicSiteConfig(selectedBranch?.slug).catch(() => null);
  return <OrderAvailabilityProvider initialConfig={config} initialBranches={branches} selectedBranchSlug={selectedBranch?.slug || null}>{children}</OrderAvailabilityProvider>;
}
