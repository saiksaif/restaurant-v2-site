"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Deal, MenuItem } from "../lib/api";
import { addDealToCart, addProductToCart, cartChangeEventName, changeCartItemQuantity, quantityForItem } from "../lib/cart";
import { useOrderAvailability } from "./OrderAvailability";

type AddToCartButtonProps = {
  item: MenuItem | Deal;
  type: "product" | "deal";
  className: string;
  children?: React.ReactNode;
  checkout?: boolean;
};

export function AddToCartButton({ item, type, className, children, checkout = false }: AddToCartButtonProps) {
  const router = useRouter();
  const { acceptingOrders, onlineOrdering } = useOrderAvailability();
  const [quantity, setQuantity] = useState(0);

  useEffect(() => {
    const syncQuantity = () => setQuantity(quantityForItem(type, item.id));
    window.setTimeout(syncQuantity, 0);
    window.addEventListener(cartChangeEventName(), syncQuantity);
    window.addEventListener("storage", syncQuantity);
    return () => {
      window.removeEventListener(cartChangeEventName(), syncQuantity);
      window.removeEventListener("storage", syncQuantity);
    };
  }, [item.id, type]);

  function add() {
    if (!acceptingOrders) return;
    if (type === "deal") addDealToCart(item as Deal);
    else addProductToCart(item as MenuItem);
    if (checkout) router.push("/order");
  }

  if (quantity > 0 && !checkout) {
    return (
      <div className="inline-flex h-9 min-w-[86px] items-center justify-between overflow-hidden rounded-full border border-red-200 bg-red-50 text-sm font-black leading-none text-red-800 shadow-sm">
        <button className="grid h-9 w-8 place-items-center hover:bg-red-100" type="button" onClick={() => changeCartItemQuantity(type, item.id, -1)} aria-label={`Remove one ${item.name}`}>
          -
        </button>
        <span className="min-w-6 text-center">{quantity}</span>
        <button className="grid h-9 w-8 place-items-center hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-45" type="button" onClick={add} disabled={!acceptingOrders} aria-label={`Add one ${item.name}`}>
          +
        </button>
      </div>
    );
  }

  return (
    <button className={className} type="button" onClick={add} disabled={!acceptingOrders} title={!acceptingOrders ? onlineOrdering?.message : undefined}>
      {acceptingOrders ? children || "Add" : "Closed"}
    </button>
  );
}
