import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { PageShell } from "../components/PageShell";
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

  const restaurantAddress = siteConfig?.address || selectedBranch?.address || fallbackAddress;
  const restaurantPhone = siteConfig?.phone || fallbackPhone;
  const branchLabel = selectedBranch?.name?.replace(/heera\s*chargha/i, "").trim();
  const visitHeading = branchLabel ? `Visit Heera Chargha ${branchLabel}` : "Visit Heera Chargha";
  const branchMap = getBranchMapLocation(selectedBranch?.name, selectedBranch?.slug);
  const mapCenter = branchMap || siteConfig?.delivery.center || null;
  const mapEmbedUrl = branchMap?.embed || (mapCenter
    ? `https://www.google.com/maps?q=${mapCenter.latitude},${mapCenter.longitude}&z=16&output=embed`
    : `https://www.google.com/maps?q=${encodeURIComponent(restaurantAddress)}&output=embed`);
  const mapHref = mapCenter
    ? `https://www.google.com/maps/search/?api=1&query=${mapCenter.latitude},${mapCenter.longitude}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(restaurantAddress)}`;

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
                <article className="contact-visit">
                  <span className="reference-eyebrow">Visit</span>
                  <h2>{visitHeading}</h2>
                  <p className="contact-visit-address">{restaurantAddress}</p>
                  <p>Open daily for delivery, pickup, and family meals.</p>
                </article>
              </div>
            </div>

            <section className="contact-location" aria-label="Branch location">
              <span className="reference-eyebrow">Location</span>
              <div className="contact-map-frame">
                <iframe
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  src={mapEmbedUrl}
                  title={`${selectedBranch?.name || "Heera Chargha"} location on Google Maps`}
                />
              </div>
              <a className="reference-button" href={mapHref} target="_blank" rel="noreferrer">Get directions</a>
            </section>
          </div>
        </section>
      </main>
    </PageShell>
  );
}
