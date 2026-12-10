import Image from "next/image";
import Link from "next/link";
import { ProductActions, ProductCartButton } from "@/components/product-actions";
import { BookBadge } from "@/components/book-badge";
import { BookPrice } from "@/components/book-price";
import type { StoreProduct } from "@/lib/storefront/types";

export type ProductCardItem = Pick<
  StoreProduct,
  "id" | "slug" | "title" | "author" | "price" | "compareAtPrice" | "badge" | "cover" | "mark" | "coverImage" | "isAvailable"
>;

type ProductCardProps = {
  product: ProductCardItem;
  layout?: "grid" | "list";
  favoriteAction?: "favorite" | "remove";
};

export function ProductCard({ product, layout = "grid", favoriteAction = "favorite" }: ProductCardProps) {
  const isListLayout = layout === "list";
  const productHref = `/books/${product.slug}`;

  return (
    <article className={`book-card${isListLayout ? " book-card-list" : ""}`}>
      <div className={`book-cover-wrap${product.coverImage ? " literary-cover" : ""}`}>
        <Link className="book-cover-link" href={productHref} aria-label={`عرض تفاصيل ${product.title}`}>
          {product.coverImage ? (
            <Image
              className="literary-cover-image"
              src={product.coverImage}
              alt={`غلاف ${product.title}`}
              fill
              sizes={isListLayout ? "(max-width: 600px) 30vw, 180px" : "(max-width: 600px) 45vw, (max-width: 900px) 22vw, 16vw"}
            />
          ) : (
            <div className={`book-cover ${product.cover}`} aria-label={`غلاف ${product.title}`} role="img">
              <strong>{(product.mark ?? product.title).split("\n").map((line, index) => <span key={`${index}-${line}`}>{line}</span>)}</strong>
            </div>
          )}
        </Link>
        <BookBadge label={product.badge} variant="card" />
        {!isListLayout && <ProductActions productId={product.id} title={product.title} isAvailable={product.isAvailable} mode={favoriteAction} />}
      </div>
      <div className="book-info">
        <div className="book-title-row">
          <h3><Link className="book-title-link" href={productHref}>{product.title}</Link></h3>
          {isListLayout && <ProductActions productId={product.id} title={product.title} isAvailable={product.isAvailable} mode={favoriteAction} />}
        </div>
        {isListLayout && product.author && <p className="book-author">{product.author}</p>}
        <BookPrice className="price-row" price={product.price} compareAtPrice={product.compareAtPrice} variant="catalog" />
        <ProductCartButton productId={product.id} title={product.title} isAvailable={product.isAvailable} />
      </div>
    </article>
  );
}
