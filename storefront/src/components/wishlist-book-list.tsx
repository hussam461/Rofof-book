"use client";

import Link from "next/link";
import { ArrowLeft, Heart } from "lucide-react";
import { CollectionBookList } from "@/components/collection-book-list";
import { useStore } from "@/components/store-provider";
import type { StoreBook } from "@/lib/storefront/types";

type WishlistBookListProps = {
  books: readonly StoreBook[];
};

export function WishlistBookList({ books }: WishlistBookListProps) {
  const { favorites, favoritesReady } = useStore();

  if (!favoritesReady) {
    return (
      <div className="collection-loading wishlist-loading" role="status" aria-busy="true" aria-live="polite">
        <span className="collection-loading-indicator" aria-hidden="true" />
        <p>جارٍ استعادة قائمة رغباتك...</p>
      </div>
    );
  }

  const favoriteIds = new Set(favorites);
  const favoriteBooks = books.filter((book) => favoriteIds.has(book.id));

  if (favoriteBooks.length === 0) {
    return (
      <section className="collection-empty-state wishlist-empty-state" aria-labelledby="wishlist-empty-title">
        <span><Heart size={27} aria-hidden="true" /></span>
        <h2 id="wishlist-empty-title">قائمة رغباتك فارغة حالياً</h2>
        <p>اضغط على أيقونة القلب في أي كتاب لتحفظه هنا وتعود إليه لاحقاً.</p>
        <Link className="wishlist-empty-action" href="/#categories">
          تصفّح الكتب <ArrowLeft size={16} aria-hidden="true" />
        </Link>
      </section>
    );
  }

  return <CollectionBookList books={favoriteBooks} favoriteAction="remove" />;
}
