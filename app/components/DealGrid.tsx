import { Deal, dealImageUrl, money } from "../lib/api";
import { AddToCartButton } from "./AddToCartButton";
import { DealDetailsDialog } from "./DealDetailsDialog";
import { OptimizedImage } from "./OptimizedImage";

export function DealGrid({ deals, emptyText = "Deals will appear here when they are enabled from the admin panel." }: { deals: Deal[]; emptyText?: string }) {
  if (!deals.length) {
    return (
      <div className="rounded-md border border-dashed border-stone-300 bg-white p-8 text-center text-sm text-stone-500">
        {emptyText}
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {deals.map((deal) => (
        <article className="overflow-hidden rounded-md border border-stone-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl" key={deal.id}>
          <OptimizedImage alt={deal.name} className="aspect-[4/3] w-full object-cover" src={dealImageUrl(deal.image)} width={720} height={540} sizes="(min-width: 1280px) 33vw, (min-width: 640px) 50vw, 100vw" />
          <div className="grid gap-5 p-5">
            <div>
              <div className="flex items-center justify-between gap-4">
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-black uppercase text-amber-800">
                  {deal.discountPercent ? `Save ${deal.discountPercent}%` : deal.isFeatured ? "Featured" : "Deal"}
                </span>
                <span className="text-sm font-black text-stone-950">{money(deal.salePrice)}</span>
              </div>
              <h3 className="mt-5 text-xl font-black text-stone-950">{deal.name}</h3>
              <p className="mt-3 line-clamp-2 min-h-12 text-sm leading-6 text-stone-600">
                {deal.description || deal.products.map((product) => `${product.quantity}x ${product.name}`).join(", ")}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <AddToCartButton item={deal} type="deal" className="rounded-full bg-red-700 px-4 py-2 text-sm font-black text-white hover:bg-red-800">
                Add deal
              </AddToCartButton>
              <DealDetailsDialog deal={deal} />
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
