import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, BookOpenText } from "lucide-react";
import type { CategoryCardContent } from "@/lib/storefront/types";

type CategoryCardProps = {
  category: CategoryCardContent;
};

export function CategoryCard({ category }: CategoryCardProps) {
  return (
    <Link className="category-card" href={category.href} aria-label={`استكشف ${category.name}`}>
      <span className="category-card-art" aria-hidden="true">
        {category.imageUrl ? (
          <Image
            className="category-card-art-image"
            src={category.imageUrl}
            alt=""
            fill
            sizes="(max-width: 449px) 58px, (max-width: 600px) 72px, (max-width: 900px) 84px, 96px"
            unoptimized
          />
        ) : (
          <BookOpenText className="category-card-art-icon" strokeWidth={1.5} />
        )}
      </span>
      <span className="category-card-bottom">
        <span className="category-card-name">{category.name}</span>
        <span className="category-card-arrow"><ArrowLeft size={14} aria-hidden="true" /></span>
      </span>
    </Link>
  );
}
