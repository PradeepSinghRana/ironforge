"use client";

import { useSyncExternalStore } from "react";
import type { Product } from "@/lib/types";

export type CartItem = Pick<Product, "id" | "slug" | "name" | "price" | "image_url" | "category" | "stock"> & {
  quantity: number;
};

type CartState = { items: CartItem[]; isOpen: boolean; hydrated: boolean };

const STORAGE_KEY = "ironforge-cart-v1";
const SERVER_STATE: CartState = { items: [], isOpen: false, hydrated: false };
const listeners = new Set<() => void>();
let state: CartState | null = null;

function getState(): CartState {
  if (state) return state;
  let items: CartItem[] = [];
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (Array.isArray(parsed)) items = parsed;
  } catch {
    // corrupted storage: start fresh
  }
  state = { items, isOpen: false, hydrated: true };
  return state;
}

function setState(update: (prev: CartState) => Partial<CartState>) {
  const prev = getState();
  state = { ...prev, ...update(prev) };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items));
  } catch {
    // storage full or blocked: cart still works in memory
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      state = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export const cart = {
  open: () => setState(() => ({ isOpen: true })),
  setOpen: (isOpen: boolean) => setState(() => ({ isOpen })),

  add(product: Product, quantity = 1) {
    if (product.stock <= 0) return;
    setState(({ items }) => {
      const existing = items.find((i) => i.id === product.id);
      const next = existing
        ? items.map((i) =>
            i.id === product.id
              ? { ...i, stock: product.stock, quantity: Math.min(i.quantity + quantity, product.stock) }
              : i,
          )
        : [
            ...items,
            {
              id: product.id,
              slug: product.slug,
              name: product.name,
              price: product.price,
              image_url: product.image_url,
              category: product.category,
              stock: product.stock,
              quantity: Math.min(quantity, product.stock),
            },
          ];
      return { items: next, isOpen: true };
    });
  },

  update(id: string, quantity: number) {
    setState(({ items }) => ({
      items:
        quantity <= 0
          ? items.filter((i) => i.id !== id)
          : items.map((i) => (i.id === id ? { ...i, quantity: Math.min(quantity, i.stock) } : i)),
    }));
  },

  remove(id: string) {
    setState(({ items }) => ({ items: items.filter((i) => i.id !== id) }));
  },

  clear() {
    setState(() => ({ items: [] }));
  },
};

export function useCart() {
  const snapshot = useSyncExternalStore(subscribe, getState, () => SERVER_STATE);
  const count = snapshot.items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = snapshot.items.reduce((sum, i) => sum + i.quantity * i.price, 0);
  return { ...snapshot, count, subtotal, ...cart };
}
