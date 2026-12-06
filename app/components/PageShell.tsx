import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { getBranches, getPublicSiteConfig, type Branch, type PublicSiteConfig } from "../lib/api";
import { OrderAvailabilityProvider } from "./OrderAvailability";
import { PageFrame } from "./SiteChrome";

export async function PageShell({
  children,
  initialConfig,
  initialBranches,
  activeBranchSlug,
}: {
  children: ReactNode;
  initialConfig?: PublicSiteConfig | null;
  initialBranches?: Branch[] | null;
  activeBranchSlug?: string | null;
}) {
  const cookieStore = await cookies();
  const cookieBranchSlug = cookieStore.get("public_branch_slug")?.value;
  const branches = initialBranches === undefined
    ? await getBranches().catch(() => null)
    : initialBranches;
  const candidateBranchSlug = activeBranchSlug === undefined ? cookieBranchSlug : activeBranchSlug;
  const branchSlug = candidateBranchSlug && branches?.some((branch) => branch.slug === candidateBranchSlug)
    ? candidateBranchSlug
    : null;
  const config = initialConfig === undefined
    ? await getPublicSiteConfig(branchSlug || undefined).catch(() => null)
    : initialConfig;

  return (
    <OrderAvailabilityProvider
      initialConfig={config}
      initialBranches={branches}
      selectedBranchSlug={branchSlug}
    >
      <PageFrame>{children}</PageFrame>
    </OrderAvailabilityProvider>
  );
}
