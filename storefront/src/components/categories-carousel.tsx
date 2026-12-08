"use client";

import { useState } from "react";
import { BookOpenText } from "lucide-react";
import { CarouselControlButton } from "@/components/carousel-control-button";
import { CatalogLinkCard } from "@/components/catalog-link-card";
import type { CategorySectionContent } from "@/lib/storefront/types";

const pageSize = 12;
const categoryToolbarClasses = [
  "flex min-h-[38px] items-center justify-start gap-3 mb-[14px]",
  "[direction:ltr] [@media(max-width:600px)]:min-h-[36px] [@media(max-width:600px)]:mb-3",
].join(" ");
const categoryControlsClasses = [
  "flex items-center gap-[7px] [direction:ltr]",
  "[@media(max-width:600px)]:gap-[5px]",
].join(" ");

type CategoriesCarouselProps = {
  section: CategorySectionContent;
};

export function CategoriesCarousel({ section }: CategoriesCarouselProps) {
  const [page, setPage] = useState(0);
  const pageCount = Math.ceil(section.categories.length / pageSize);
  const lastPage = Math.max(pageCount - 1, 0);
  const activePage = Math.min(page, lastPage);
  const visibleCategories = section.categories.slice(activePage * pageSize, (activePage + 1) * pageSize);

  return (
    <section className="category-section shell" id={section.id} aria-labelledby={`${section.id}-heading`}>
      <div className="category-title-wrap">
        <span className="category-title-ornament"><span /><BookOpenText size={25} /><span /></span>
        <h2 id={`${section.id}-heading`}>{section.title} <em>{section.accent}</em></h2>
        <p>{section.description}</p>
      </div>

      <div>
        <div className={categoryToolbarClasses}>
          {pageCount > 1 ? (
            <div className={categoryControlsClasses} aria-label="التنقل بين صفحات الأقسام">
              <CarouselControlButton
                direction="next"
                ariaLabel="التصنيفات التالية"
                disabled={activePage === lastPage}
                onClick={() => setPage((current) => Math.min(Math.min(current, lastPage) + 1, lastPage))}
              />
              <CarouselControlButton
                direction="previous"
                ariaLabel="التصنيفات السابقة"
                disabled={activePage === 0}
                onClick={() => setPage((current) => Math.max(Math.min(current, lastPage) - 1, 0))}
              />
            </div>
          ) : <span />}
        </div>

        <div className="category-grid">
          {visibleCategories.map((category) => <CatalogLinkCard key={category.id} item={category} />)}
        </div>
      </div>
    </section>
  );
}
