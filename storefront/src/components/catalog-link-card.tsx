import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, BookOpenText } from "lucide-react";
import type { CatalogLinkCardContent } from "@/lib/storefront/types";

type CatalogLinkCardProps = {
  item: CatalogLinkCardContent;
  variant?: "category" | "editorial" | "subcategory";
};

export function CatalogLinkCard({ item, variant = "category" }: CatalogLinkCardProps) {
  const cardClassName = variant === "editorial"
    ? "catalog-link-card catalog-link-card--editorial"
    : variant === "subcategory"
      ? "catalog-link-card catalog-link-card--subcategory"
      : "catalog-link-card";
  const href = variant === "editorial"
    ? `/collections/${item.slug}`
    : `/categories/${item.slug}`;

  return (
    <Link className={cardClassName} href={href} aria-label={`استكشف ${item.name}`}>
      <span className="catalog-link-card-art" aria-hidden="true">
        {item.imageUrl ? (
          <Image
            className="catalog-link-card-art-image"
            src={item.imageUrl}
            alt=""
            fill
            sizes="(max-width: 449px) 58px, (max-width: 600px) 72px, (max-width: 900px) 84px, 96px"
            unoptimized
          />
        ) : (
          <BookOpenText className="catalog-link-card-art-icon" strokeWidth={1.5} />
        )}
      </span>
      <span className="catalog-link-card-bottom">
        <span className="catalog-link-card-name">{item.name}</span>
        {variant !== "subcategory" && (
          <span className="catalog-link-card-arrow"><ArrowLeft size={14} aria-hidden="true" /></span>
        )}
      </span>
      {item.description && (
        <span className="catalog-link-card-description">{item.description}</span>
      )}
    </Link>
  );
}
