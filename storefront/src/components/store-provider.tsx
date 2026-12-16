"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";

export type CartLine = { productId: string; quantity: number };
type CartUpdater = (cart: CartLine[]) => CartLine[];

const cartStorageKey = "rofof-store-cart-v1";
const favoritesStorageKey = "rofof-store-favorites-v1";

function parseStoredCart(value: string): CartLine[] {
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];

    return parsed.flatMap((entry): CartLine[] => {
      if (typeof entry !== "object" || entry === null) return [];
      const line = entry as { productId?: unknown; bookId?: unknown; quantity?: unknown };
      const productId = typeof line.productId === "string" ? line.productId : line.bookId;
      return typeof productId === "string" && productId.length > 0 && Number.isInteger(line.quantity) && Number(line.quantity) > 0
        ? [{ productId, quantity: Number(line.quantity) }]
        : [];
    });
  } catch {
    return [];
  }
}

function parseStoredFavorites(value: string): string[] {
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];

    return [...new Set(parsed.filter((productId): productId is string => typeof productId === "string" && productId.length > 0))];
  } catch {
    return [];
  }
}

type StoreContextValue = {
  cart: CartLine[];
  cartReady: boolean;
  cartOpen: boolean;
  favorites: string[];
  favoritesReady: boolean;
  addToCart: (productId: string) => void;
  addQuantityToCart: (productId: string, quantity: number) => void;
  clearCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  toggleFavorite: (productId: string) => void;
  removeUnavailableProducts: (productIds: ReadonlySet<string>) => void;
  updateQuantity: (productId: string, quantity: number) => void;
};

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartReady, setCartReady] = useState(false);
  const cartReadyRef = useRef(false);
  const pendingCartUpdatesRef = useRef<CartUpdater[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [favoritesReady, setFavoritesReady] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      let restoredCart: CartLine[] = [];
      try {
        const storedCart = window.localStorage.getItem(cartStorageKey);
        const storedFavorites = window.localStorage.getItem(favoritesStorageKey);
        if (storedCart) restoredCart = parseStoredCart(storedCart);
        if (storedFavorites) setFavorites(parseStoredFavorites(storedFavorites));
      } catch {
        // Keep in-memory store state available when browser storage is disabled.
      } finally {
        const pendingUpdates = pendingCartUpdatesRef.current;
        pendingCartUpdatesRef.current = [];
        setCart(pendingUpdates.reduce((current, update) => update(current), restoredCart));
        cartReadyRef.current = true;
        setCartReady(true);
        setFavoritesReady(true);
      }
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!cartReady) return;
    try {
      window.localStorage.setItem(cartStorageKey, JSON.stringify(cart));
    } catch {
      // Cart actions continue to work for the current session without storage.
    }
  }, [cart, cartReady]);

  useEffect(() => {
    if (!favoritesReady) return;
    try {
      window.localStorage.setItem(favoritesStorageKey, JSON.stringify(favorites));
    } catch {
      // Favorite actions continue to work for the current session without storage.
    }
  }, [favorites, favoritesReady]);

  function updateCart(update: CartUpdater) {
    if (!cartReadyRef.current) pendingCartUpdatesRef.current.push(update);
    setCart(update);
  }

  function addQuantityToCart(productId: string, quantity: number) {
    if (!Number.isInteger(quantity) || quantity <= 0) return;

    updateCart((current) => {
      const existing = current.find((line) => line.productId === productId);
      return existing
        ? current.map((line) => line.productId === productId ? { ...line, quantity: line.quantity + quantity } : line)
        : [...current, { productId, quantity }];
    });
    setCartOpen(true);
  }

  function addToCart(productId: string) {
    addQuantityToCart(productId, 1);
  }

  function closeCart() {
    setCartOpen(false);
  }

  const clearCart = useCallback(() => setCart([]), []);

  function toggleCart() {
    setCartOpen((open) => !open);
  }

  function toggleFavorite(productId: string) {
    setFavorites((current) => current.includes(productId)
      ? current.filter((item) => item !== productId)
      : [...current, productId]);
  }

  const removeUnavailableProducts = useCallback((productIds: ReadonlySet<string>) => {
    setCart((current) => {
      const availableLines = current.filter((line) => productIds.has(line.productId));
      return availableLines.length === current.length ? current : availableLines;
    });
  }, []);

  function updateQuantity(productId: string, quantity: number) {
    updateCart((current) => quantity <= 0
      ? current.filter((line) => line.productId !== productId)
      : current.map((line) => line.productId === productId ? { ...line, quantity } : line));
  }

  return (
    <StoreContext.Provider value={{ cart, cartReady, cartOpen, favorites, favoritesReady, addToCart, addQuantityToCart, clearCart, closeCart, toggleCart, toggleFavorite, removeUnavailableProducts, updateQuantity }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used inside StoreProvider");
  return context;
}
