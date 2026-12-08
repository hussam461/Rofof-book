import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { CollectionProductList } from "@/components/collection-product-list";
import type { ProductCardItem } from "@/components/product-card";

type CatalogProductsPageProps = {
  title: string;
  description: string;
  kindLabel: string;
  parentLabel: string;
  parentHref: string;
  products: readonly ProductCardItem[];
};

export function CatalogProductsPage({
  title,
  description,
  kindLabel,
  parentLabel,
  parentHref,
  products,
}: CatalogProductsPageProps) {
  return (
    <main className="collection-main">
      <div className="shell collection-shell">
        <nav className="collection-breadcrumb" aria-label="مسار التنقل">
          <Link href="/">الرئيسية</Link>
          <ChevronLeft size={15} aria-hidden="true" />
          <Link href={parentHref}>{parentLabel}</Link>
          <ChevronLeft size={15} aria-hidden="true" />
          <span aria-current="page">{title}</span>
        </nav>

        <header className="collection-heading">
          <span className="collection-kind">{kindLabel}</span>
          <h1>{title}</h1>
          <p>{description}</p>
        </header>

        <CollectionProductList
          products={products}
          itemLabel={{ singular: "كتاب", plural: "كتب" }}
          emptyState={{
            title: "لا توجد كتب في هذه القائمة",
            description: "ستظهر الكتب هنا عند إضافتها إلى هذه القائمة.",
          }}
        />
      </div>
    </main>
  );
}
