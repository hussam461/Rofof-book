import type { ReactNode } from "react";
import { AnnouncementBar } from "@/components/announcement-bar";
import { SiteFooter } from "@/components/site-footer";
import { StoreHeader } from "@/components/store-header";
import type { StoreProduct, StoreNavigationLink, StorefrontSettings } from "@/lib/storefront/types";

type StorefrontShellProps = {
  products: readonly StoreProduct[];
  children: ReactNode;
  className?: string;
  navigation: readonly StoreNavigationLink[];
  settings: StorefrontSettings;
  showAnnouncementBar?: boolean;
};

export function StorefrontShell({
  products,
  children,
  className,
  navigation,
  settings,
  showAnnouncementBar = true,
}: StorefrontShellProps) {
  return (
    <div className={className ? `storefront ${className}` : "storefront"}>
      <div className="store-topbar">
        {showAnnouncementBar && <AnnouncementBar settings={settings.announcementBar} />}
        <StoreHeader brand={settings.brand} products={products} navigation={navigation} />
      </div>
      {children}
      <SiteFooter settings={settings} />
    </div>
  );
}
