import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { PageShell } from "../components/PageShell";
import { BranchLocationTabs, type BranchLocation } from "../components/BranchLocationTabs";
import { getBranches, getPublicSiteConfig } from "../lib/api";
import { getBranchMapLocation } from "../lib/branch-maps";

const fallbackAddress = process.env.RESTAURANT_ADDRESS || "22 Temple Rd, Mozang Chungi, Lahore";
const fallbackPhone = process.env.RESTAURANT_PHONE || "0324 4442922";
const restaurantPhone2 = process.env.RESTAURANT_PHONE_2 || "03074444758";
const phoneHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact Heera Chargha at ${fallbackAddress}.`,
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const cookieStore = await cookies();
  const branches = await getBranches().catch(() => []);
  const storedSlug = cookieStore.get("public_branch_slug")?.value;
  const selectedBranch = branches.find((branch) => branch.slug === storedSlug) || branches[0] || null;
  const siteConfig = await getPublicSiteConfig(selectedBranch?.slug).catch(() => null);

  const restaurantPhone = siteConfig?.phone || fallbackPhone;
  const branchLocations: BranchLocation[] = branches.map((branch) => {
    const exactLocation = getBranchMapLocation(branch.name, branch.slug);
    const hasCoordinates = branch.latitude != null && branch.longitude != null
      && Number.isFinite(Number(branch.latitude)) && Number.isFinite(Number(branch.longitude));
    const coordinates = hasCoordinates ? `${branch.latitude},${branch.longitude}` : "";
    const address = branch.address || (branch.id === selectedBranch?.id ? siteConfig?.address : "") || fallbackAddress;
    return {
      id: branch.id,
      name: branch.name,
      address,
      embedUrl: exactLocation?.embed || (coordinates
        ? `https://www.google.com/maps?q=${coordinates}&z=16&output=embed`
        : `https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`),
      directionsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(coordinates || address)}`,
    };
  });
  if (!branchLocations.length) {
    const center = siteConfig?.delivery.center;
    const coordinates = center ? `${center.latitude},${center.longitude}` : "";
    const address = siteConfig?.address || fallbackAddress;
    branchLocations.push({
      id: 0,
      name: siteConfig?.restaurantName || "Heera Chargha",
      address,
      embedUrl: coordinates
        ? `https://www.google.com/maps?q=${coordinates}&z=16&output=embed`
        : `https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`,
      directionsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(coordinates || address)}`,
    });
  }

  return (
    <PageShell
      initialConfig={siteConfig}
      initialBranches={branches}
      activeBranchSlug={selectedBranch?.slug || null}
    >
      <main>
        <section className="reference-section contact-page">
          <header className="contact-heading">
            <p className="reference-eyebrow">Contact us</p>
            <h1 className="about-title">Come hungry. Leave happy.</h1>
          </header>

          <div className="contact-layout">
            <div className="contact-left-column">
              <div className="contact-info-grid">
                <article>
                  <span className="reference-eyebrow">Phone</span>
                  <a href={phoneHref(restaurantPhone)}>{restaurantPhone}</a>
                  <p>For order changes, pickup timing, and delivery support.</p>
                </article>
                <article>
                  <span className="reference-eyebrow">Alternative</span>
                  <a href={phoneHref(restaurantPhone2)}>{restaurantPhone2}</a>
                  <p>For restaurant and order enquiries.</p>
                </article>
              </div>

              <div className="contact-secondary-info">
                <article>
                  <span className="reference-eyebrow">Order help</span>
                  <p>Need to change an order? Call us directly. To follow an active order, use your order code and phone number.</p>
                  <div className="reference-hero-actions">
                    <Link className="reference-button-outline" href="/order">Place an order</Link>
                    <Link className="reference-button-outline" href="/track">Track order</Link>
                  </div>
                </article>
              </div>
            </div>

            <section className="contact-location" aria-label="Branch location">
              <span className="reference-eyebrow">Location</span>
              <BranchLocationTabs
                branches={branchLocations}
                initialBranchId={selectedBranch?.id}
                frameClassName="contact-map-frame"
              />
            </section>
          </div>
        </section>
      </main>
    </PageShell>
  );
}
