import Image from "next/image";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import type { BrandIdentity } from "@/lib/storefront/types";

type StoreBrandProps = {
  brand: BrandIdentity;
  className?: string;
  iconSize?: number;
};

export function StoreBrand({ brand, className, iconSize = 22 }: StoreBrandProps) {
  const brandClassName = ["brand", className].filter(Boolean).join(" ");

  return (
    <Link href="/" className={brandClassName} aria-label={`${brand.name}، الصفحة الرئيسية`}>
      <span className="brand-mark">
        {brand.logoUrl ? (
          <Image src={brand.logoUrl} alt="" width={iconSize} height={iconSize} unoptimized />
        ) : (
          <BookOpen size={iconSize} aria-hidden="true" />
        )}
      </span>
      <span className="brand-copy">
        <strong>{brand.name}</strong>
        <small>{brand.wordmark}</small>
      </span>
    </Link>
  );
}
