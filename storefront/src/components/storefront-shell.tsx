import type { ReactNode } from "react";
import { AnnouncementBar } from "@/components/announcement-bar";
import { SiteFooter } from "@/components/site-footer";
import { StoreHeader } from "@/components/store-header";
import type { StoreBook, StoreNavigationLink, StorefrontSettings } from "@/lib/storefront/types";

type StorefrontShellProps = {
  books: readonly StoreBook[];
  children: ReactNode;
  className?: string;
  navigation: readonly StoreNavigationLink[];
  settings: StorefrontSettings;
  showAnnouncementBar?: boolean;
};

export function StorefrontShell({
  books,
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
        <StoreHeader brand={settings.brand} books={books} navigation={navigation} />
      </div>
      {children}
      <SiteFooter settings={settings} />
    </div>
  );
}
