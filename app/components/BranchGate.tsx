"use client";

import { useEffect } from "react";
import { BranchSelector } from "./BranchSelector";
import { clearPublicBranch, storePublicBranch } from "../lib/branch-selection";

export function BranchGate({ branch, availableBranches = [] }: { branch?: string; availableBranches?: string[] }) {
  useEffect(() => {
    const storedBranch = window.localStorage.getItem("public_branch_slug");
    if (branch) {
      if (availableBranches.includes(branch)) storePublicBranch(branch);
      else clearPublicBranch();
      return;
    }
    if (storedBranch && availableBranches.includes(storedBranch)) {
      window.location.replace(`/menu?branch=${encodeURIComponent(storedBranch)}`);
      return;
    }
    if (storedBranch) clearPublicBranch();
  }, [availableBranches, branch]);

  if (branch) return null;
  return <BranchSelector redirectPath="/menu" />;
}
