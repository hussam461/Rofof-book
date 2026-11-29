"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, BookOpen, Search, X } from "lucide-react";
import { useEffect, useRef, type FormEvent, type KeyboardEvent, type RefObject } from "react";
import type { StoreBook } from "@/lib/storefront/types";

type StoreSearchDialogProps = {
  open: boolean;
  books: readonly StoreBook[];
  query: string;
  onQueryChange: (query: string) => void;
  inputRef: RefObject<HTMLInputElement | null>;
  dialogRef: RefObject<HTMLElement | null>;
  onClose: () => void;
};

function formatPrice(amount: number) {
  return `${new Intl.NumberFormat("ar-YE").format(amount)} ر.ي`;
}

function normalizeSearchText(value: string) {
  return value
    .normalize("NFKC")
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/\s+/g, " ")
    .trim()
    .toLocaleLowerCase("ar");
}

export function StoreSearchDialog({ open, books, query, onQueryChange, inputRef, dialogRef, onClose }: StoreSearchDialogProps) {
  const resultRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const normalizedQuery = normalizeSearchText(query);
  const results = normalizedQuery
    ? books.filter((book) => normalizeSearchText(`${book.title} ${book.author ?? ""}`).includes(normalizedQuery)).slice(0, 12)
    : [];

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [inputRef, open]);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    resultRefs.current[0]?.click();
  }

  function handleInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (!results.length) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      resultRefs.current[0]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      resultRefs.current[results.length - 1]?.focus();
    }
  }

  function handleResultKeyDown(event: KeyboardEvent<HTMLAnchorElement>, index: number) {
    if (event.key === "ArrowDown" && index < results.length - 1) {
      event.preventDefault();
      resultRefs.current[index + 1]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (index === 0) inputRef.current?.focus();
      else resultRefs.current[index - 1]?.focus();
    }
  }

  return (
    <div className={`store-search-overlay${open ? " is-open" : ""}`} aria-hidden={!open} inert={!open}>
      <button className="store-search-backdrop" type="button" onClick={onClose} aria-label="إغلاق البحث" />
      <section ref={dialogRef} className="store-search-dialog" id="store-search-dialog" role="dialog" aria-modal="true" aria-labelledby="store-search-title">
        <header className="store-search-heading">
          <button className="store-search-close" type="button" onClick={onClose} aria-label="إغلاق البحث"><X size={24} /></button>
          <h2 id="store-search-title">ابحث في موقعنا</h2>
          <span className="store-search-heading-spacer" />
        </header>
        <form className="store-search-form" role="search" onSubmit={submitSearch}>
          <label className="sr-only" htmlFor="store-search-input">ابحث عن كتاب أو مؤلف</label>
          <input
            ref={inputRef}
            id="store-search-input"
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            onKeyDown={handleInputKeyDown}
            autoComplete="off"
            placeholder="ابحث عن كتاب أو مؤلف..."
          />
          <Search size={21} aria-hidden="true" />
        </form>
        <div className="store-search-results-heading" aria-live="polite">
          <h3>{query.trim() ? `نتائج البحث (${results.length})` : "نتائج البحث"}</h3>
          {query.trim() && results.length === 0 && <p>لم نعثر على كتب مطابقة. جرّب كلمة أخرى.</p>}
          {!query.trim() && <p>اكتب اسم كتاب أو مؤلف للعثور عليه.</p>}
        </div>
        {results.length > 0 && (
          <ul className="store-search-results">
            {results.map((book, index) => (
              <li key={book.id}>
                <Link
                  ref={(element) => { resultRefs.current[index] = element; }}
                  href="#books"
                  onClick={onClose}
                  onKeyDown={(event) => handleResultKeyDown(event, index)}
                >
                  <span className={`store-search-cover ${book.cover}`}>
                    {book.coverImage ? <Image src={book.coverImage} alt="" fill sizes="64px" /> : <BookOpen size={22} aria-hidden="true" />}
                  </span>
                  <span className="store-search-result-info">
                    <strong>{book.title}</strong>
                    <small>{book.author ?? "متوفر في رفوف"}</small>
                    <b>{formatPrice(book.price)}</b>
                  </span>
                  <ArrowLeft size={17} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
