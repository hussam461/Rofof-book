"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useRef, useState, type TouchEvent } from "react";
import { BookCard, type BookCardBook } from "@/components/book-card";

type BookShelfProps = {
  id: string;
  title: string;
  accent: string;
  description: string;
  books: BookCardBook[];
  tone: string;
};

export function BookShelf({ id, title, accent, description, books, tone }: BookShelfProps) {
  const desktopBooksPerPage = 6;
  const [page, setPage] = useState(0);
  const [booksPerPage, setBooksPerPage] = useState(desktopBooksPerPage);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const mobileViewport = window.matchMedia("(max-width: 600px)");
    const tabletViewport = window.matchMedia("(max-width: 900px)");
    const compactViewport = window.matchMedia("(max-width: 1199px)");
    const updateBooksPerPage = () => {
      setBooksPerPage(
        mobileViewport.matches ? 2 : tabletViewport.matches ? 3 : compactViewport.matches ? 4 : desktopBooksPerPage,
      );
      setPage(0);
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
  }, [desktopBooksPerPage]);

  const pageCount = Math.max(1, Math.ceil(books.length / booksPerPage));
  const lastPage = pageCount - 1;
  const activePage = Math.min(page, lastPage);
  const pages = Array.from({ length: pageCount }, (_, pageIndex) =>
    books.slice(pageIndex * booksPerPage, (pageIndex + 1) * booksPerPage),
  );

  function handleTouchEnd(event: TouchEvent<HTMLDivElement>) {
    const startX = touchStartX.current;
    touchStartX.current = null;
    if (startX === null) return;

    const endX = event.changedTouches[0]?.clientX;
    if (endX === undefined) return;

    const swipeDistance = endX - startX;
    if (swipeDistance < -48) {
      setPage((current) => Math.min(Math.min(current, lastPage) + 1, lastPage));
    } else if (swipeDistance > 48) {
      setPage((current) => Math.max(Math.min(current, lastPage) - 1, 0));
    }
  }

  return (
    <section className={`featured-section shelf-section ${tone}`} id={id} aria-labelledby={`${id}-heading`}>
      <div className="shell">
        <div className="section-heading shelf-heading">
          <div className="shelf-heading-copy">
            <h2 id={`${id}-heading`}>{title} <em>{accent}</em></h2>
            <p>{description}</p>
          </div>
          <div className="shelf-heading-actions">
            <div className="carousel-controls shelf-carousel-controls" aria-label={`التنقل بين صفحات ${title}`}>
              <button type="button" onClick={() => setPage((current) => Math.min(Math.min(current, lastPage) + 1, lastPage))} aria-label={`التالي: ${title}`} disabled={activePage >= lastPage}>
                <ArrowLeft size={17} />
              </button>
              <button type="button" onClick={() => setPage((current) => Math.max(Math.min(current, lastPage) - 1, 0))} aria-label={`السابق: ${title}`} disabled={activePage === 0}>
                <ArrowRight size={17} />
              </button>
            </div>
            <Link className="text-link" href={`/collections/${id}`}>عرض الكل</Link>
          </div>
        </div>
        <div
          className="shelf-carousel-viewport"
          id={`${id}-grid`}
          role="region"
          aria-label={`كتب ${title}`}
          aria-roledescription="رف كتب"
          onTouchStart={(event) => { touchStartX.current = event.changedTouches[0]?.clientX ?? null; }}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={() => { touchStartX.current = null; }}
        >
          <div
            className="shelf-carousel-track"
            style={{
              width: `${pageCount * 100}%`,
              transform: `translateX(${activePage * (100 / pageCount)}%)`,
            }}
          >
            {pages.map((booksOnPage, pageIndex) => (
              <div
                className="books-grid shelf-carousel-page"
                key={`${id}-page-${pageIndex}`}
                style={{ flexBasis: `${100 / pageCount}%` }}
                aria-hidden={pageIndex !== activePage}
                inert={pageIndex !== activePage}
                role="group"
                aria-label={`${pageIndex + 1} من ${pageCount}`}
                aria-roledescription="صفحة كتب"
              >
                {booksOnPage.map((book) => <BookCard key={`${id}-${book.id}`} book={book} />)}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
