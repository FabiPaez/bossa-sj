"use client";

import { useEffect, useState } from "react";
import { useCart } from "@/features/cart/store";

export function useCartReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    Promise.resolve(useCart.persist.rehydrate()).finally(() => setReady(true));
  }, []);
  return ready;
}

export function CartHydration() {
  useCartReady();
  return null;
}
