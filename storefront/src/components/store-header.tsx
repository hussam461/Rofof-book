"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import type { MouseEvent } from "react";
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  Heart,
  House,
  Menu,
  Minus,
  Plus,
  Search,
  ShoppingCart,
  Trash2,
  X,
} from "lucide-react";
import { useStore } from "@/components/store-provider";
import { StoreBrand } from "@/components/store-brand";
import { navigationIconMap } from "@/lib/storefront/icon-registry";
import type { BrandIdentity, StoreBook, StoreNavigationLink } from "@/lib/storefront/types";

type Panel = "cart" | "favorites" | null;

type StoreHeaderProps = {
  brand: BrandIdentity;
  books: readonly StoreBook[];
  navigation: readonly StoreNavigationLink[];
};

function formatPrice(amount: number) {
  return `${new Intl.NumberFormat("ar-YE").format(amount)} ر.ي`;
}

export function StoreHeader({ brand, books, navigation }: StoreHeaderProps) {
  const { cart, favorites, addToCart, toggleFavorite, updateQuantity } = useStore();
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
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuCloseButtonRef = useRef<HTMLButtonElement>(null);
  const navigationRef = useRef<HTMLElement>(null);
  const menuMotionTimeoutRef = useRef<number | null>(null);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => {
    const book = books.find((candidate) => candidate.id === item.bookId);
    return sum + (book?.price ?? 0) * item.quantity;
  }, 0);
  const panelBooks = panel === "cart"
    ? cart.flatMap((item) => {
      const book = books.find((candidate) => candidate.id === item.bookId);
      return book ? [{ book, quantity: item.quantity }] : [];
    })
    : favorites.flatMap((bookId) => {
      const book = books.find((candidate) => candidate.id === bookId);
      return book ? [{ book, quantity: 1 }] : [];
    });
  const searchResults = searchQuery.trim()
    ? books.filter((book) => `${book.title} ${book.author ?? ""}`.toLocaleLowerCase("ar").includes(searchQuery.trim().toLocaleLowerCase("ar"))).slice(0, 12)
    : [];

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

      const clickedPanel = panelRef.current?.contains(target) ?? false;
      const clickedTrigger = favoritesButtonRef.current?.contains(target) || cartButtonRef.current?.contains(target);
      if (panel && !clickedPanel && !clickedTrigger) setPanel(null);

      const clickedMenu = menuButtonRef.current?.contains(target) || navigationRef.current?.contains(target);
      if (menuOpen && !clickedMenu) closeMenu();
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        const searchWasOpen = searchOpen;
        setPanel(null);
        closeMenu();
        setSearchOpen(false);
        if (searchWasOpen) searchButtonRef.current?.focus();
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
  }, [closeMenu, menuOpen, panel, searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    searchInputRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen && !menuOpen) return;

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
  }, [menuOpen, searchOpen]);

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
    closeMenu();
    setSearchQuery("");
    setSearchOpen(true);
  }

  function closeSearch() {
    setSearchOpen(false);
    searchButtonRef.current?.focus();
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    searchInputRef.current?.blur();
  }

  return (
    <header className="site-header">
      <div className="header-main shell">
        <button className="mobile-nav-toggle" ref={menuButtonRef} type="button" onClick={toggleMenu} aria-label={menuOpen ? "إغلاق القائمة" : "فتح القائمة"} aria-expanded={menuOpen} aria-controls="main-navigation">
          {menuOpen ? <X size={19} /> : <Menu size={19} />}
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
          <button className={`favorite-trigger${panel === "favorites" ? " is-active" : ""}`} ref={favoritesButtonRef} type="button" onClick={(event) => togglePanel("favorites", event)} aria-label={`المفضلة، ${favorites.length} كتب`} aria-expanded={panel === "favorites"} aria-controls="store-popover">
            <Heart size={22} fill={favorites.length ? "currentColor" : "none"} />
            {favorites.length > 0 && <span className="header-count">{favorites.length}</span>}
          </button>
          <button id="store-cart-trigger" className={`cart-button${panel === "cart" ? " is-active" : ""}`} ref={cartButtonRef} type="button" onClick={(event) => togglePanel("cart", event)} aria-label={`السلة، ${formatPrice(cartTotal)}`} aria-expanded={panel === "cart"} aria-controls="store-popover">
            <span className="cart-icon"><ShoppingCart size={21} />{cartCount > 0 && <i>{cartCount}</i>}</span>
            <span className="cart-total">{formatPrice(cartTotal)}</span>
          </button>

          {panel && (
            <aside className="store-popover" id="store-popover" ref={panelRef} style={{ top: panelPosition.top, right: panelPosition.right, maxHeight: panelPosition.maxHeight }} aria-label={panel === "cart" ? "سلة التسوق" : "قائمة الرغبات"}>
            <div className="store-popover-heading">
              <div><span>{panel === "cart" ? "سلة التسوق" : "قائمة الرغبات"}</span><small>{panelBooks.length ? `${panelBooks.length} كتب` : "رفوفك تنتظر كتاباً"}</small></div>
              <button className="popover-close" type="button" onClick={() => setPanel(null)} aria-label="إغلاق"><X size={19} /></button>
            </div>
            {panelBooks.length === 0 ? (
              <p className="store-empty">{panel === "cart" ? "لم تضف كتباً إلى سلتك بعد." : "احفظ الكتب التي أعجبتك لتجدها هنا."}</p>
            ) : (
              <ul className="store-lines">
                {panelBooks.map(({ book, quantity }) => (
                  <li key={book.id}>
                    <div className={`mini-cover ${book.cover}`} aria-hidden="true"><BookOpen size={19} /></div>
                    <div className="store-line-info"><strong>{book.title}</strong><small>{panel === "cart" ? `${formatPrice(book.price)} · الكمية ${quantity}` : formatPrice(book.price)}</small></div>
                    {panel === "cart" ? (
                      <div className="quantity-actions">
                        <button type="button" onClick={() => updateQuantity(book.id, quantity - 1)} aria-label={`تقليل كمية ${book.title}`}><Minus size={13} /></button>
                        <span>{quantity}</span>
                        <button type="button" onClick={() => addToCart(book.id)} aria-label={`زيادة كمية ${book.title}`}><Plus size={13} /></button>
                      </div>
                    ) : (
                      <button className="remove-favorite" type="button" onClick={() => toggleFavorite(book.id)} aria-label={`إزالة ${book.title} من الرغبات`}><Trash2 size={16} /></button>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {panel === "cart" && cart.length > 0 && <div className="store-popover-total"><span>الإجمالي</span><strong>{formatPrice(cartTotal)}</strong></div>}
            {panel === "favorites" && favorites.length > 0 && <button className="move-favorites" type="button" onClick={() => { favorites.forEach(addToCart); setPanel("cart"); }}>أضف المفضلة إلى السلة <ArrowLeft size={15} /></button>}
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

      <div
        className={`store-search-overlay${searchOpen ? " is-open" : ""}`}
        aria-hidden={!searchOpen}
        inert={!searchOpen}
      >
          <button className="store-search-backdrop" type="button" onClick={closeSearch} aria-label="إغلاق البحث" />
          <section ref={searchDialogRef} className="store-search-dialog" id="store-search-dialog" role="dialog" aria-modal="true" aria-labelledby="store-search-title">
            <header className="store-search-heading">
              <button className="store-search-close" type="button" onClick={closeSearch} aria-label="إغلاق البحث"><X size={24} /></button>
              <h2 id="store-search-title">ابحث في موقعنا</h2>
              <span className="store-search-heading-spacer" />
            </header>
            <form className="store-search-form" role="search" onSubmit={submitSearch}>
              <label className="sr-only" htmlFor="store-search-input">ابحث عن كتاب أو مؤلف</label>
              <input
                ref={searchInputRef}
                id="store-search-input"
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                autoComplete="off"
                placeholder="ابحث عن كتاب، مؤلف أو تصنيف..."
              />
              <Search size={21} aria-hidden="true" />
            </form>
            <div className="store-search-results-heading">
              <h3>{searchQuery.trim() ? `نتائج البحث (${searchResults.length})` : "نتائج البحث"}</h3>
              {searchQuery.trim() && searchResults.length === 0 && <p>لم نعثر على كتب مطابقة. جرّب كلمة أخرى.</p>}
              {!searchQuery.trim() && <p>اكتب اسم كتاب أو مؤلف للعثور عليه.</p>}
            </div>
            {searchResults.length > 0 && (
              <ul className="store-search-results">
                {searchResults.map((book) => (
                  <li key={book.id}>
                    <Link href="#books" onClick={() => setSearchOpen(false)}>
                      <span className={`store-search-cover ${book.cover}`}>
                        {"coverImage" in book && book.coverImage ? <Image src={book.coverImage} alt="" fill sizes="64px" /> : <BookOpen size={22} aria-hidden="true" />}
                      </span>
                      <span className="store-search-result-info">
                        <strong>{book.title}</strong>
                        <small>{book.author ?? "متوفر في رفوف"}</small>
                        <b>{formatPrice(book.price)}</b>
                      </span>
                      <ArrowLeft size={17} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
      </div>
    </header>
  );
}
