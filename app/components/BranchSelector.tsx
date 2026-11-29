"use client";

import { useEffect, useState } from "react";
import type { Branch } from "../lib/api";
import { getBranches, publicApi } from "../lib/api";

export function BranchSelector() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { getBranches().then(setBranches).catch(() => setMessage("Unable to load branches.")); }, []);
  function choose(branch: Branch) { window.localStorage.setItem("public_branch_slug", branch.slug); window.location.href = `/menu?branch=${encodeURIComponent(branch.slug)}`; }
  async function nearest() {
    if (!navigator.geolocation) { setMessage("Location is unavailable. Choose a branch manually."); return; }
    setBusy(true); setMessage("");
    navigator.geolocation.getCurrentPosition(async (position) => {
      try { const result = await publicApi<{ branch: Branch | null }>(`/api/public/branches/nearest?latitude=${position.coords.latitude}&longitude=${position.coords.longitude}`); if (result.branch) choose(result.branch); else setMessage("No branch with a configured location was found."); } catch (error) { setMessage(error instanceof Error ? error.message : "Unable to find the nearest branch."); } finally { setBusy(false); }
    }, () => { setBusy(false); setMessage("Location permission was not granted. Choose a branch manually."); }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 });
  }
  return <section className="mx-auto max-w-4xl rounded-md border border-stone-200 bg-white p-6 shadow-sm"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-sm font-semibold uppercase text-red-700">Choose your branch</p><h2 className="mt-1 text-2xl font-black">Order from the nearest kitchen</h2><p className="mt-2 text-sm text-stone-600">Use your location or select a branch to see its menu and delivery area.</p></div><button className="rounded-full bg-red-700 px-4 py-2 text-sm font-bold text-white disabled:opacity-50" onClick={nearest} disabled={busy}>{busy ? "Finding branch..." : "Use my location"}</button></div><div className="mt-5 grid gap-3 sm:grid-cols-2">{branches.map((branch) => <button className="rounded-md border border-stone-200 p-4 text-left transition hover:border-red-300 hover:bg-red-50" key={branch.id} onClick={() => choose(branch)}><div className="font-bold">{branch.name}</div><div className="mt-1 text-sm text-stone-600">{branch.address || "Address not configured"}</div><div className="mt-2 text-xs text-stone-500">{branch.ordering_enabled ? "Online ordering available" : "Online ordering unavailable"}</div></button>)}</div>{message ? <p className="mt-4 text-sm text-amber-800">{message}</p> : null}</section>;
}
