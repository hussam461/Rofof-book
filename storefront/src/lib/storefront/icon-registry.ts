import { BookOpen, CircleHelp, House, LayoutGrid, Tag, TrendingUp, type LucideIcon } from "lucide-react";
import type { NavigationIconKey } from "@/lib/storefront/types";

export const navigationIconMap: Record<NavigationIconKey, LucideIcon> = {
  house: House,
  "layout-grid": LayoutGrid,
  "book-open": BookOpen,
  "trending-up": TrendingUp,
  tag: Tag,
  "circle-help": CircleHelp,
};
