import {
  Baby,
  BadgeCheck,
  BookHeart,
  BookOpenText,
  Brain,
  BriefcaseBusiness,
  CircleHelp,
  Feather,
  FlaskConical,
  House,
  Landmark,
  LayoutGrid,
  LibraryBig,
  ScrollText,
  Sprout,
  Tag,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import type { CategoryIconKey, NavigationIconKey } from "@/lib/storefront/types";

export const categoryIconMap: Record<CategoryIconKey, LucideIcon> = {
  "book-heart": BookHeart,
  baby: Baby,
  brain: Brain,
  "scroll-text": ScrollText,
  "flask-conical": FlaskConical,
  landmark: Landmark,
  "badge-check": BadgeCheck,
  "library-big": LibraryBig,
  "book-open-text": BookOpenText,
  "briefcase-business": BriefcaseBusiness,
  sprout: Sprout,
  feather: Feather,
};

export const navigationIconMap: Record<NavigationIconKey, LucideIcon> = {
  house: House,
  "layout-grid": LayoutGrid,
  "trending-up": TrendingUp,
  tag: Tag,
  "circle-help": CircleHelp,
};
