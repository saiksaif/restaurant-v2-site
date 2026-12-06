import type { Metadata } from "next";
import { cookies } from "next/headers";
import { getBranches, getPublicSiteConfig } from "../lib/api";
import { OrderAvailabilityProvider } from "../components/OrderAvailability";

export const metadata: Metadata = {
  title: "Track Order",
  description: "Track your Heera Chargha delivery order using your order code and phone number.",
  alternates: { canonical: "/track" },
  robots: {
    index: false,
    follow: false,
  },
};

export default async function TrackLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const cookieStore = await cookies();
  const branches = await getBranches().catch(() => null);
  const cookieBranchSlug = cookieStore.get("public_branch_slug")?.value;
  const selectedBranch = branches?.find((branch) => branch.slug === cookieBranchSlug) || null;
  const config = await getPublicSiteConfig(selectedBranch?.slug).catch(() => null);
  return <OrderAvailabilityProvider initialConfig={config} initialBranches={branches} selectedBranchSlug={selectedBranch?.slug || null}>{children}</OrderAvailabilityProvider>;
}
