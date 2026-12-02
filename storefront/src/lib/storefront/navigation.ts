import type { StoreNavigationLink } from "@/lib/storefront/types";

export function getStoreNavigation(
  navigation: readonly StoreNavigationLink[],
  activeId?: string,
): StoreNavigationLink[] {
  return navigation.map((item) => ({
    ...item,
    href: item.href.startsWith("#") ? `/${item.href}` : item.href,
    active: item.id === activeId,
  }));
}
