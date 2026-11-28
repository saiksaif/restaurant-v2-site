import { MenuItem, money, productImageUrl } from "../lib/api";
import { AddToCartButton } from "./AddToCartButton";
import { OptimizedImage } from "./OptimizedImage";

export function MenuGrid({ items, limit }: { items: MenuItem[]; limit?: number }) {
  const visible = typeof limit === "number" ? items.slice(0, limit) : items;
  if (!visible.length) {
    return (
      <div className="rounded-md border border-dashed border-stone-300 bg-white p-8 text-center text-sm text-stone-500">
        Online menu items will appear here after products are enabled from the POS catalog.
      </div>
    );
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {visible.map((item) => (
        <article className="overflow-hidden rounded-md border border-stone-200 bg-white shadow-sm" key={item.id}>
          <div className="aspect-[4/3] bg-stone-200">
            <OptimizedImage alt={item.name} className="h-full w-full object-cover" src={productImageUrl(item.online_image_url)} width={720} height={540} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
          </div>
          <div className="grid gap-3 p-4">
            <div>
              <div className="text-xs font-semibold uppercase text-red-700">{item.sub_category_name || item.category_name || "House menu"}</div>
              <h3 className="mt-1 text-lg font-semibold">{item.name}</h3>
              <p className="mt-2 min-h-10 text-sm leading-6 text-stone-600">
                {item.online_description || "Freshly prepared and packed for delivery."}
              </p>
            </div>
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="font-semibold">{money(item.discounted_sale_price || item.sale_price)}</div>
                {Number(item.discount_percent || 0) > 0 ? <div className="text-xs text-stone-400 line-through">{money(item.sale_price)}</div> : null}
              </div>
              <AddToCartButton item={item} type="product" className="rounded-full bg-stone-950 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800">
                Add
              </AddToCartButton>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
