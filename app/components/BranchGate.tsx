"use client";

import { useEffect } from "react";
import { BranchSelector } from "./BranchSelector";

export function BranchGate({ branch, availableBranches = [] }: { branch?: string; availableBranches?: string[] }) {
  useEffect(() => {
    const storedBranch = window.localStorage.getItem("public_branch_slug");
    if (branch) {
      if (availableBranches.includes(branch)) window.localStorage.setItem("public_branch_slug", branch);
      else window.localStorage.removeItem("public_branch_slug");
      return;
    }
    if (storedBranch && availableBranches.includes(storedBranch)) {
      window.location.replace(`/menu?branch=${encodeURIComponent(storedBranch)}`);
      return;
    }
    if (storedBranch) window.localStorage.removeItem("public_branch_slug");
  }, [availableBranches, branch]);

  if (branch) return null;
  return <BranchSelector redirectPath="/menu" />;
}
