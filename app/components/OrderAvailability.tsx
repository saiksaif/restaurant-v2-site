"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Branch, OnlineOrderingAvailability, PublicSiteConfig, getPublicSiteConfig, validatePublicCart } from "../lib/api";
import { clearCart, readCart, writeCart } from "../lib/cart";
import { clearPublicBranch, storePublicBranch } from "../lib/branch-selection";

type OrderAvailabilityContextValue = {
  config: PublicSiteConfig | null;
  onlineOrdering: OnlineOrderingAvailability | null;
  acceptingOrders: boolean;
  loading: boolean;
  branches: Branch[];
  branchesReady: boolean;
  branchesFailed: boolean;
  selectedBranch: Branch | null;
};

const EMPTY_BRANCHES: Branch[] = [];

const OrderAvailabilityContext = createContext<OrderAvailabilityContextValue>({
  config: null,
  onlineOrdering: null,
  acceptingOrders: true,
  loading: true,
  branches: [],
  branchesReady: false,
  branchesFailed: false,
  selectedBranch: null,
});

export function OrderAvailabilityProvider({
  children,
  initialConfig = null,
  initialBranches,
  selectedBranchSlug = null,
}: {
  children: ReactNode;
  initialConfig?: PublicSiteConfig | null;
  initialBranches?: Branch[] | null;
  selectedBranchSlug?: string | null;
}) {
  const [config, setConfig] = useState<PublicSiteConfig | null>(initialConfig);
  const [loading, setLoading] = useState(!initialConfig);
  const branches = initialBranches || EMPTY_BRANCHES;

  useEffect(() => {
    if (!initialBranches) return;
    const storedBranch = window.localStorage.getItem("public_branch_slug");
    if (selectedBranchSlug && initialBranches.some((branch) => branch.slug === selectedBranchSlug)) {
      storePublicBranch(selectedBranchSlug);
    } else if (storedBranch && !initialBranches.some((branch) => branch.slug === storedBranch)) {
      clearPublicBranch();
    } else if (storedBranch) {
      storePublicBranch(storedBranch);
    }
  }, [initialBranches, selectedBranchSlug]);

  useEffect(() => {
    let cancelled = false;
    async function loadConfig() {
      try {
        const result = initialConfig || await getPublicSiteConfig();
        if (cancelled) return;
        setConfig(result);
        if (!result.onlineOrdering.acceptingOrders) {
          clearCart();
        } else {
          const cart = readCart();
          if (cart.length) {
            validatePublicCart(cart)
              .then((validation) => {
                if (!cancelled) writeCart(validation.items);
              })
              .catch(() => {});
          }
        }
      } catch {
        // Keep the server-rendered page available if the config API is offline.
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void loadConfig();
    return () => {
      cancelled = true;
    };
  }, [initialConfig]);

  const value = useMemo(() => ({
    config,
    onlineOrdering: config?.onlineOrdering || null,
    acceptingOrders: config?.onlineOrdering?.acceptingOrders !== false,
    loading,
    branches,
    branchesReady: initialBranches !== undefined,
    branchesFailed: initialBranches === null,
    selectedBranch: branches.find((branch) => branch.slug === selectedBranchSlug) || null,
  }), [branches, config, initialBranches, loading, selectedBranchSlug]);

  return (
    <OrderAvailabilityContext.Provider value={value}>
      {config?.onlineOrdering && !config.onlineOrdering.acceptingOrders ? (
        <div className="order-status-banner">
          {config.onlineOrdering.message}
        </div>
      ) : null}
      {children}
    </OrderAvailabilityContext.Provider>
  );
}

export function useOrderAvailability() {
  return useContext(OrderAvailabilityContext);
}
