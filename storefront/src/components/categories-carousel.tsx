"use client";

import { useState, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight, BookOpenText } from "lucide-react";
import { categoryIconMap } from "@/lib/storefront/icon-registry";
import type { CategorySectionContent } from "@/lib/storefront/types";

const pageSize = 12;

type CategoriesCarouselProps = {
  section: CategorySectionContent;
};

export function CategoriesCarousel({ section }: CategoriesCarouselProps) {
  const [page, setPage] = useState(0);
  const pageCount = Math.ceil(section.categories.length / pageSize);
  const visibleCategories = section.categories.slice(page * pageSize, (page + 1) * pageSize);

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
              <button type="button" onClick={() => setPage((current) => Math.min(current + 1, pageCount - 1))} aria-label="التصنيفات التالية" disabled={page === pageCount - 1}>
                <ArrowLeft size={17} />
              </button>
              <button type="button" onClick={() => setPage((current) => Math.max(current - 1, 0))} aria-label="التصنيفات السابقة" disabled={page === 0}>
                <ArrowRight size={17} />
              </button>
            </div>
          ) : <span />}
        </div>

        <div className="category-grid">
          {visibleCategories.map((category, index) => {
            const Icon = categoryIconMap[category.iconKey];
            return (
              <a className="category-card" href={category.href} key={category.id} aria-label={`قسم ${category.name}`} style={{ "--card-index": index } as CSSProperties}>
                <span className="category-medallion"><Icon size={43} strokeWidth={1.5} aria-hidden="true" /></span>
                <span className="category-card-bottom">
                  <span className="category-slide-title">{category.name}</span>
                  <span className="category-card-arrow"><ArrowLeft size={14} aria-hidden="true" /></span>
                </span>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}