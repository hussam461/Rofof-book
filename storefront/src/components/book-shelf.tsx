"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type UIEvent } from "react";
import { CarouselControlButton } from "@/components/carousel-control-button";
import { ProductCard, type ProductCardItem } from "@/components/product-card";

export type BookShelfProps = {
  id: string;
  slug: string;
  title: string;
  accent?: string;
  description?: string;
  books: ProductCardItem[];
  tone: string;
  viewAllHref?: string;
};

export function BookShelf({ id, slug, title, accent, description, books, tone, viewAllHref }: BookShelfProps) {
  const [activePage, setActivePage] = useState(0);
  const [booksPerPage, setBooksPerPage] = useState(6);
  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mobileViewport = window.matchMedia("(max-width: 600px)");
    const tabletViewport = window.matchMedia("(max-width: 900px)");
    const compactViewport = window.matchMedia("(max-width: 1199px)");
    const updateBooksPerPage = () => {
      viewportRef.current?.scrollTo({ left: 0, behavior: "instant" });
      setActivePage(0);
      setBooksPerPage(
        mobileViewport.matches ? 2 : tabletViewport.matches ? 3 : compactViewport.matches ? 4 : 6,
      );
    };

    updateBooksPerPage();
    mobileViewport.addEventListener("change", updateBooksPerPage);
    tabletViewport.addEventListener("change", updateBooksPerPage);
    compactViewport.addEventListener("change", updateBooksPerPage);
    return () => {
      mobileViewport.removeEventListener("change", updateBooksPerPage);
      tabletViewport.removeEventListener("change", updateBooksPerPage);
      compactViewport.removeEventListener("change", updateBooksPerPage);
    };
  }, []);

  const pageCount = Math.max(1, Math.ceil(books.length / booksPerPage));
  const lastPage = pageCount - 1;
  const collectionHref = viewAllHref ?? `/collections/${slug}`;

  function handleScroll(event: UIEvent<HTMLDivElement>) {
    const viewport = event.currentTarget;
    const viewportBounds = viewport.getBoundingClientRect();
    const cards = viewport.querySelectorAll<HTMLElement>(".book-card");
    const firstCard = cards[0];
    const lastCard = cards[cards.length - 1];

    if (!firstCard || cards.length <= booksPerPage) {
      setActivePage(0);
      return;
    }

    const isAtStart = Math.abs(firstCard.getBoundingClientRect().right - viewportBounds.right) <= 2;
    const isAtEnd = lastCard !== undefined
      && Math.abs(lastCard.getBoundingClientRect().left - viewportBounds.left) <= 2;

    if (isAtStart) {
      setActivePage(0);
      return;
    }

    if (isAtEnd) {
      setActivePage(lastPage);
      return;
    }

    let nearestIndex = 0;
    let nearestDistance = Number.POSITIVE_INFINITY;

    cards.forEach((card, index) => {
      const distance = Math.abs(card.getBoundingClientRect().right - viewportBounds.right);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
      }
    });

    const nearestPage = Math.round(nearestIndex / booksPerPage);
    setActivePage(Math.min(Math.max(nearestPage, 0), lastPage));
  }

  function scrollToPage(nextPage: number) {
    const viewport = viewportRef.current;
    const targetCard = viewport?.querySelectorAll<HTMLElement>(".book-card")[nextPage * booksPerPage];
    if (!targetCard) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    targetCard.scrollIntoView({
      behavior: reducedMotion ? "instant" : "smooth",
      block: "nearest",
      inline: "start",
    });
  }

  return (
    <section className={`featured-section shelf-section ${tone}`} id={id} aria-labelledby={`${id}-heading`}>
      <div className="shell">
        <div className="section-heading shelf-heading">
          <div className="shelf-heading-copy">
            <h2 id={`${id}-heading`}>
              {title}{accent ? <>{" "}<em>{accent}</em></> : null}
            </h2>
            {description ? <p>{description}</p> : null}
          </div>
          <div className="shelf-heading-actions">
            <div className="carousel-controls shelf-carousel-controls" aria-label={`التنقل بين كتب ${title}`}>
              <CarouselControlButton
                direction="next"
                ariaLabel={`التالي: ${title}`}
                disabled={activePage >= lastPage}
                onClick={() => scrollToPage(Math.min(activePage + 1, lastPage))}
              />
              <CarouselControlButton
                direction="previous"
                ariaLabel={`السابق: ${title}`}
                disabled={activePage === 0}
                onClick={() => scrollToPage(Math.max(activePage - 1, 0))}
              />
            </div>
            <Link className="text-link" href={collectionHref}>عرض الكل</Link>
          </div>
        </div>
        <div
          className="shelf-carousel-viewport"
          ref={viewportRef}
          id={`${id}-grid`}
          role="region"
          aria-label={`كتب ${title}`}
          aria-roledescription="رف كتب"
          tabIndex={0}
          onScroll={handleScroll}
        >
          <div className="shelf-carousel-track">
            {books.map((book) => <ProductCard key={`${id}-${book.id}`} product={book} />)}
          </div>
        </div>
      </div>
    </section>
  );
}
