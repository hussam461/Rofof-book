"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, BookOpenText } from "lucide-react";
import { CategoryCard } from "@/components/category-card";
import type { CategorySectionContent } from "@/lib/storefront/types";

const pageSize = 12;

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

      <div className="category-grid-shell">
        <div className="category-toolbar">
          {pageCount > 1 ? (
            <div className="carousel-controls category-controls" aria-label="التنقل بين صفحات الأقسام">
              <button type="button" onClick={() => setPage((current) => Math.min(Math.min(current, lastPage) + 1, lastPage))} aria-label="التصنيفات التالية" disabled={activePage === lastPage}>
                <ArrowLeft size={17} />
              </button>
              <button type="button" onClick={() => setPage((current) => Math.max(Math.min(current, lastPage) - 1, 0))} aria-label="التصنيفات السابقة" disabled={activePage === 0}>
                <ArrowRight size={17} />
              </button>
            </div>
          ) : <span />}
        </div>

        <div className="category-grid">
          {visibleCategories.map((category) => <CategoryCard key={category.id} category={category} />)}
        </div>
      </div>
    </section>
  );
}
