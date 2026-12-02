"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  Heart,
  House,
  Menu,
  Search,
  ShoppingCart,
  Trash2,
  X,
} from "lucide-react";
import { useStore } from "@/components/store-provider";
import { StoreBrand } from "@/components/store-brand";
import { CartDrawer } from "@/components/cart-drawer";
import { StoreSearchDialog } from "@/components/store-search-dialog";
import { navigationIconMap } from "@/lib/storefront/icon-registry";
import { formatPrice } from "@/lib/storefront/format-price";
import type { BrandIdentity, StoreBook, StoreNavigationLink } from "@/lib/storefront/types";

type Panel = "cart" | "favorites" | null;

type StoreHeaderProps = {
  brand: BrandIdentity;
  books: readonly StoreBook[];
  navigation: readonly StoreNavigationLink[];
};

export function StoreHeader({ brand, books, navigation }: StoreHeaderProps) {
  const { cart, cartOpen, favorites, addToCart, closeCart: closeCartPanel, toggleCart, toggleFavorite } = useStore();
  const [panel, setPanel] = useState<Panel>(null);
  const [panelPosition, setPanelPosition] = useState({ top: 0, right: 16, maxHeight: 540 });
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuMotionEnabled, setMenuMotionEnabled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const panelRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  const searchDialogRef = useRef<HTMLElement>(null);
  const favoritesButtonRef = useRef<HTMLButtonElement>(null);
  const cartButtonRef = useRef<HTMLButtonElement>(null);
  const cartDialogRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuCloseButtonRef = useRef<HTMLButtonElement>(null);
  const navigationRef = useRef<HTMLElement>(null);
  const menuMotionTimeoutRef = useRef<number | null>(null);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const favoriteBooks = favorites.flatMap((bookId) => {
    const book = books.find((candidate) => candidate.id === bookId);
    return book ? [book] : [];
  });

  const enableMenuMotion = useCallback(() => {
    if (menuMotionTimeoutRef.current !== null) window.clearTimeout(menuMotionTimeoutRef.current);
    setMenuMotionEnabled(true);
    menuMotionTimeoutRef.current = window.setTimeout(() => {
      menuMotionTimeoutRef.current = null;
      setMenuMotionEnabled(false);
    }, 700);
  }, []);

  const closeMenu = useCallback(() => {
    if (!menuOpen) return;
    enableMenuMotion();
    setMenuOpen(false);
  }, [enableMenuMotion, menuOpen]);

  const toggleMenu = useCallback(() => {
    enableMenuMotion();
    setMenuOpen((open) => !open);
  }, [enableMenuMotion]);

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      const target = event.target;
      if (!(target instanceof Node)) return;

      const clickedPanel = (panelRef.current?.contains(target) ?? false)
        || (cartDialogRef.current?.contains(target) ?? false);
      const clickedTrigger = favoritesButtonRef.current?.contains(target) || cartButtonRef.current?.contains(target);
      if ((panel || cartOpen) && !clickedPanel && !clickedTrigger) {
        setPanel(null);
        closeCartPanel();
      }

      const clickedMenu = menuButtonRef.current?.contains(target) || navigationRef.current?.contains(target);
      if (menuOpen && !clickedMenu) closeMenu();
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        const searchWasOpen = searchOpen;
        const cartWasOpen = cartOpen;
        const favoritesWereOpen = panel === "favorites";
        setPanel(null);
        closeCartPanel();
        closeMenu();
        setSearchOpen(false);
        if (searchWasOpen) searchButtonRef.current?.focus();
        else if (cartWasOpen) cartButtonRef.current?.focus();
        else if (favoritesWereOpen) favoritesButtonRef.current?.focus();
        return;
      }

      if (event.key === "Tab" && searchOpen) {
        const focusableElements = searchDialogRef.current?.querySelectorAll<HTMLElement>("button:not([disabled]), input:not([disabled]), a[href]");
        if (!focusableElements?.length) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];
        if (event.shiftKey && document.activeElement === firstElement) {
          event.preventDefault();
          lastElement.focus();
        } else if (!event.shiftKey && document.activeElement === lastElement) {
          event.preventDefault();
          firstElement.focus();
        }
      }

      if (event.key === "Tab" && cartOpen) {
        const focusableElements = cartDialogRef.current?.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]");
        if (!focusableElements?.length) return;
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];
        if (event.shiftKey && document.activeElement === firstElement) {
          event.preventDefault();
          lastElement.focus();
        } else if (!event.shiftKey && document.activeElement === lastElement) {
          event.preventDefault();
          firstElement.focus();
        }
      }

      if (event.key === "Tab" && menuOpen) {
        const focusableElements = navigationRef.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
        if (!focusableElements?.length) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];
        if (event.shiftKey && document.activeElement === firstElement) {
          event.preventDefault();
          lastElement.focus();
        } else if (!event.shiftKey && document.activeElement === lastElement) {
          event.preventDefault();
          firstElement.focus();
        }
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [cartOpen, closeCartPanel, closeMenu, menuOpen, panel, searchOpen]);

  useEffect(() => {
    if (!cartOpen) return;
    cartDialogRef.current?.querySelector<HTMLElement>("button")?.focus();
  }, [cartOpen]);

  useEffect(() => {
    if (!searchOpen && !menuOpen && !cartOpen) return;

    const body = document.body;
    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    const currentPaddingRight = Number.parseFloat(window.getComputedStyle(body).paddingRight) || 0;

    body.style.overflow = "hidden";
    if (scrollbarWidth > 0) body.style.paddingRight = `${currentPaddingRight + scrollbarWidth}px`;

    return () => {
      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPaddingRight;
    };
  }, [cartOpen, menuOpen, searchOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const menuButton = menuButtonRef.current;
    menuCloseButtonRef.current?.focus();
    return () => {
      if (window.matchMedia("(max-width: 820px)").matches) {
        menuButton?.focus();
      }
    };
  }, [menuOpen]);

  useEffect(() => {
    const desktopViewport = window.matchMedia("(min-width: 821px)");
    const resetMenuForViewportChange = () => {
      if (menuMotionTimeoutRef.current !== null) {
        window.clearTimeout(menuMotionTimeoutRef.current);
        menuMotionTimeoutRef.current = null;
        setMenuMotionEnabled(false);
      }
      if (desktopViewport.matches) setMenuOpen(false);
    };

    window.addEventListener("resize", resetMenuForViewportChange);
    desktopViewport.addEventListener("change", resetMenuForViewportChange);
    return () => {
      window.removeEventListener("resize", resetMenuForViewportChange);
      desktopViewport.removeEventListener("change", resetMenuForViewportChange);
      if (menuMotionTimeoutRef.current !== null) window.clearTimeout(menuMotionTimeoutRef.current);
    };
  }, []);

  function togglePanel(nextPanel: Exclude<Panel, null>, event: MouseEvent<HTMLButtonElement>) {
    setSearchOpen(false);
    if (nextPanel === "cart") {
      setPanel(null);
      toggleCart();
      return;
    }
    if (panel === nextPanel) {
      setPanel(null);
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();
    const panelWidth = Math.min(370, window.innerWidth - 32);
    const maxRight = Math.max(16, window.innerWidth - panelWidth - 16);
    const preferredRight = window.innerWidth - bounds.right;
    const top = Math.min(bounds.bottom + 10, Math.max(16, window.innerHeight - 180));
    setPanelPosition({
      top,
      right: Math.min(Math.max(preferredRight, 16), maxRight),
      maxHeight: Math.max(160, window.innerHeight - top - 16),
    });
    setPanel(nextPanel);
  }

  function openSearch() {
    setPanel(null);
    closeCartPanel();
    closeMenu();
    setSearchQuery("");
    setSearchOpen(true);
  }

  function closeCart() {
    setPanel(null);
    closeCartPanel();
    cartButtonRef.current?.focus();
  }

  function closeFavorites() {
    setPanel(null);
    favoritesButtonRef.current?.focus();
  }

  function addFavoritesToCart() {
    favoriteBooks.forEach(({ id: bookId }) => addToCart(bookId));
    setPanel(null);
  }

  function closeSearch() {
    setSearchOpen(false);
    setSearchQuery("");
    searchButtonRef.current?.focus();
  }

  return (
    <header className="site-header">
      <div className="header-main shell">
        <button className="mobile-nav-toggle" ref={menuButtonRef} type="button" onClick={toggleMenu} aria-label={menuOpen ? "إغلاق القائمة" : "فتح القائمة"} aria-expanded={menuOpen} aria-controls="main-navigation">
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <StoreBrand brand={brand} iconSize={25} />

        <nav
          className={`main-navigation${menuOpen ? " is-open" : ""}${menuMotionEnabled ? " has-motion" : ""}`}
          ref={navigationRef}
          id="main-navigation"
          aria-label="التنقل الرئيسي"
          onTransitionEnd={(event) => {
            if (event.target !== event.currentTarget || event.propertyName !== "transform") return;
            if (menuMotionTimeoutRef.current !== null) window.clearTimeout(menuMotionTimeoutRef.current);
            menuMotionTimeoutRef.current = null;
            setMenuMotionEnabled(false);
          }}
        >
          <div className="mobile-menu-header">
            <Link
              className="mobile-menu-home"
              href="/"
              aria-label="الصفحة الرئيسية"
              onClick={closeMenu}
            >
              <House size={23} />
            </Link>
            <strong>تصفح المتجر</strong>
            <button
              ref={menuCloseButtonRef}
              className="mobile-menu-close"
              type="button"
              onClick={closeMenu}
              aria-label="إغلاق القائمة"
            >
              <X size={23} />
            </button>
          </div>
          <div className="mobile-menu-content">
            <span className="mobile-menu-section-label">التنقّل</span>
            {navigation.map((item) => {
              const Icon = navigationIconMap[item.iconKey];
              return (
                <Link className={item.active ? "nav-active" : undefined} href={item.href} key={item.id} onClick={closeMenu}>
                  <span className="mobile-menu-icon"><Icon size={21} /></span>
                  <span>{item.label}</span>
                  {item.showChevron && <ChevronDown className="mobile-menu-chevron" size={17} />}
                </Link>
              );
            })}
          </div>
          <div className="mobile-menu-footer">
            <strong>تسوّق بسهولة</strong>
            <p>تصفّح منتجاتنا واختر ما يناسبك.</p>
          </div>
        </nav>

        <div className="header-actions">
          <button ref={searchButtonRef} className={`search-trigger${searchOpen ? " is-active" : ""}`} type="button" onClick={openSearch} aria-label="فتح البحث" aria-expanded={searchOpen} aria-controls="store-search-dialog">
            <Search size={21} />
          </button>
          <button className={`favorite-trigger has-action-tooltip${panel === "favorites" ? " is-active" : ""}`} ref={favoritesButtonRef} type="button" onClick={(event) => togglePanel("favorites", event)} aria-label={`المفضلة، ${favorites.length} كتب`} aria-haspopup="dialog" aria-expanded={panel === "favorites"} aria-controls="store-popover">
            <Heart size={22} fill={favorites.length ? "currentColor" : "none"} />
            {favorites.length > 0 && <span className="header-count">{favorites.length}</span>}
            <span className="store-action-tooltip" aria-hidden="true">قائمة الرغبات</span>
          </button>
          <button id="store-cart-trigger" className={`cart-button has-action-tooltip${cartOpen ? " is-active" : ""}`} ref={cartButtonRef} type="button" onClick={(event) => togglePanel("cart", event)} aria-label={`السلة، عدد العناصر ${cartCount}`} aria-expanded={cartOpen} aria-controls="cart-drawer">
            <span className="cart-icon"><ShoppingCart size={21} />{cartCount > 0 && <i>{cartCount}</i>}</span>
            <span className="store-action-tooltip" aria-hidden="true">سلة المشتريات</span>
          </button>

          {panel === "favorites" && (
            <aside className="store-popover" id="store-popover" ref={panelRef} style={{ top: panelPosition.top, right: panelPosition.right, maxHeight: panelPosition.maxHeight }} role="dialog" aria-modal="false" aria-labelledby="store-popover-title">
            <div className="store-popover-heading">
              <div><span id="store-popover-title">قائمة الرغبات</span><small>{favoriteBooks.length ? `${favoriteBooks.length} كتب` : "رفوفك تنتظر كتاباً"}</small></div>
              <button className="popover-close" type="button" onClick={closeFavorites} aria-label="إغلاق"><X size={19} /></button>
            </div>
            {favoriteBooks.length === 0 ? (
              <p className="store-empty">احفظ الكتب التي أعجبتك لتجدها هنا.</p>
            ) : (
              <ul className="store-lines">
                {favoriteBooks.map((book) => (
                  <li key={book.id}>
                    <Link className={`mini-cover ${book.cover}`} href={`/books/${book.id}`} aria-label={`عرض ${book.title}`} onClick={() => setPanel(null)}>
                      {book.coverImage ? <Image src={book.coverImage} alt="" fill sizes="40px" /> : <BookOpen size={19} />}
                    </Link>
                    <div className="store-line-info">
                      <Link className="store-line-link" href={`/books/${book.id}`} onClick={() => setPanel(null)}>
                        <strong>{book.title}</strong>
                      </Link>
                      <small>{formatPrice(book.price)}</small>
                    </div>
                    <button className="remove-favorite" type="button" onClick={() => toggleFavorite(book.id)} aria-label={`إزالة ${book.title} من الرغبات`}><Trash2 size={16} /></button>
                  </li>
                ))}
              </ul>
            )}
            {favoriteBooks.length > 0 && <button className="move-favorites" type="button" onClick={addFavoritesToCart}>أضف المفضلة إلى السلة <ArrowLeft size={15} /></button>}
            <Link className="wishlist-page-link" href="/wishlist" onClick={() => setPanel(null)}>
              عرض قائمة الرغبات كاملة <ArrowLeft size={15} aria-hidden="true" />
            </Link>
            </aside>
          )}
        </div>
      </div>

      <button
        className={`mobile-menu-backdrop${menuOpen ? " is-open" : ""}${menuMotionEnabled ? " has-motion" : ""}`}
        type="button"
        onClick={closeMenu}
        aria-label="إغلاق القائمة"
        aria-hidden={!menuOpen}
        inert={!menuOpen}
      />

      <StoreSearchDialog
        open={searchOpen}
        books={books}
        query={searchQuery}
        onQueryChange={setSearchQuery}
        inputRef={searchInputRef}
        dialogRef={searchDialogRef}
        onClose={closeSearch}
      />

        <CartDrawer open={cartOpen} books={books} dialogRef={cartDialogRef} onClose={closeCart} />

    </header>
  );
}
