import Image from "next/image";
import Link from "next/link";
import type { StoreEditorialCollection } from "@/lib/storefront/editorial-collections";

type FeaturedEditorialCollectionsProps = {
  collections: readonly (StoreEditorialCollection & { imageUrl: string })[];
};

export function FeaturedEditorialCollections({ collections }: FeaturedEditorialCollectionsProps) {
  if (collections.length === 0) return null;

  return (
    <section className="featured-editorial-collections" aria-label="مجموعات الكتب المصورة">
      <div className="shell">
        <div className="featured-editorial-collections-grid">
          {collections.map((collection) => (
            <Link
              key={collection.id}
              className="featured-editorial-collection-link"
              href={`/collections/${collection.slug}`}
              aria-label={`استكشف مجموعة ${collection.title}`}
            >
              <Image
                className="featured-editorial-collection-image"
                src={collection.imageUrl}
                alt=""
                fill
                sizes="(max-width: 600px) 46vw, (max-width: 900px) 30vw, 22vw"
              />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
