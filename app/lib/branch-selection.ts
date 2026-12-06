export function storePublicBranch(slug: string) {
  window.localStorage.setItem("public_branch_slug", slug);
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `public_branch_slug=${encodeURIComponent(slug)}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
  window.dispatchEvent(new Event("public-branch-change"));
}

export function clearPublicBranch() {
  window.localStorage.removeItem("public_branch_slug");
  document.cookie = "public_branch_slug=; Path=/; Max-Age=0; SameSite=Lax";
  window.dispatchEvent(new Event("public-branch-change"));
}
