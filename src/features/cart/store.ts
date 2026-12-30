"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "@/features/catalog/types";
import { primaryImage } from "@/features/catalog/filters";

export type CartItem = { id: string; slug: string; name: string; price: number; image: string | null; quantity: number; stock: number };
type CartState = {
  items: CartItem[];
  add: (product: Product, quantity?: number) => void;
  setQuantity: (id: string, quantity: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  reconcile: (products: Product[]) => void;
};

export const useCart = create<CartState>()(persist((set) => ({
  items: [],
  add: (product, quantity = 1) => set((state) => {
    if (product.stock_quantity < 1) return state;
    const amount = Number.isFinite(quantity) ? Math.max(1, Math.floor(quantity)) : 1;
    const existing = state.items.find((item) => item.id === product.id);
    if (existing) return { items: state.items.map((item) => item.id === product.id
      ? { ...item, stock: product.stock_quantity, quantity: Math.min(item.quantity + amount, product.stock_quantity) } : item) };
    return { items: [...state.items, {
      id: product.id, slug: product.slug, name: product.name, price: product.price,
      image: primaryImage(product)?.public_url ?? null, quantity: Math.min(amount, product.stock_quantity), stock: product.stock_quantity,
    }] };
  }),
  setQuantity: (id, quantity) => set((state) => ({
    items: state.items.map((item) => item.id === id ? { ...item, quantity: Math.max(1, Math.min(Math.floor(quantity) || 1, item.stock)) } : item),
  })),
  remove: (id) => set((state) => ({ items: state.items.filter((item) => item.id !== id) })),
  clear: () => set({ items: [] }),
  reconcile: (products) => set((state) => ({
    items: state.items.map((item) => {
      const product = products.find((entry) => entry.id === item.id);
      return product ? { ...item, name: product.name, price: product.price, stock: product.stock_quantity,
        image: primaryImage(product)?.public_url ?? null } : { ...item, stock: 0 };
    }),
  })),
}), { name: "bossa-cart-v1", skipHydration: true }));
