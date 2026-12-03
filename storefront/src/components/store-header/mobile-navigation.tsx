import Link from "next/link";
import { ChevronDown, House, X } from "lucide-react";
import type { RefObject, TransitionEvent } from "react";
import { navigationIconMap } from "@/lib/storefront/icon-registry";
import type { StoreNavigationLink } from "@/lib/storefront/types";

type MobileNavigationProps = {
  isOpen: boolean;
  hasMotion: boolean;
  navigation: readonly StoreNavigationLink[];
  navigationRef: RefObject<HTMLElement | null>;
  closeButtonRef: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  onTransitionEnd: (event: TransitionEvent<HTMLElement>) => void;
};

type MobileNavigationBackdropProps = {
  isOpen: boolean;
  hasMotion: boolean;
  onClose: () => void;
};

export function MobileNavigation({
  isOpen,
  hasMotion,
  navigation,
  navigationRef,
  closeButtonRef,
  onClose,
  onTransitionEnd,
}: MobileNavigationProps) {
  return (
    <nav
      className={`main-navigation${isOpen ? " is-open" : ""}${hasMotion ? " has-motion" : ""}`}
      ref={navigationRef}
      id="main-navigation"
      aria-label="التنقل الرئيسي"
      onTransitionEnd={onTransitionEnd}
    >
      <div className="mobile-menu-header">
        <Link className="mobile-menu-home" href="/" aria-label="الصفحة الرئيسية" onClick={onClose}>
          <House size={23} />
        </Link>
        <strong>تصفح المتجر</strong>
        <button
          ref={closeButtonRef}
          className="mobile-menu-close"
          type="button"
          onClick={onClose}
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
            <Link className={item.active ? "nav-active" : undefined} href={item.href} key={item.id} onClick={onClose}>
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
  );
}

export function MobileNavigationBackdrop({ isOpen, hasMotion, onClose }: MobileNavigationBackdropProps) {
  return (
    <button
      className={`mobile-menu-backdrop${isOpen ? " is-open" : ""}${hasMotion ? " has-motion" : ""}`}
      type="button"
      onClick={onClose}
      aria-label="إغلاق القائمة"
      aria-hidden={!isOpen}
      inert={!isOpen}
    />
  );
}
