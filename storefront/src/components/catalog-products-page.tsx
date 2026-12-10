import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { CollectionProductList } from "@/components/collection-product-list";
import { CatalogLinkCard } from "@/components/catalog-link-card";
import type { ProductCardItem } from "@/components/product-card";
import type { CatalogLinkCardContent } from "@/lib/storefront/types";

type CatalogProductsPageProps = {
  title: string;
  description: string;
  kindLabel: string;
  parentLabel: string;
  parentHref: string;
  products: readonly ProductCardItem[];
  childCategories?: readonly CatalogLinkCardContent[];
};

export function CatalogProductsPage({
  title,
  description,
  kindLabel,
  parentLabel,
  parentHref,
  products,
  childCategories = [],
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
          {description && <p>{description}</p>}
        </header>

        {childCategories.length > 0 && (
          <section className="catalog-child-categories" aria-label="التصنيفات الفرعية">
            <div className="category-grid">
              {childCategories.map((category) => <CatalogLinkCard key={category.id} item={category} />)}
            </div>
          </section>
        )}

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
