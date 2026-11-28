import Link from "next/link";
import { ArrowLeft, BookOpen, ChevronLeft, Info } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";

export type LegalDocumentSection = {
  id: string;
  title: string;
  paragraphs: readonly string[];
};

type LegalDocumentPageProps = {
  title: string;
  eyebrow: string;
  intro: string;
  updated: string;
  noteTitle: string;
  noteText: string;
  sections: readonly LegalDocumentSection[];
  closingText: string;
};

export function LegalDocumentPage({
  title,
  eyebrow,
  intro,
  updated,
  noteTitle,
  noteText,
  sections,
  closingText,
}: LegalDocumentPageProps) {
  return (
    <div className="storefront legal-page">
      <header className="legal-header shell">
        <Link href="/" className="brand legal-brand" aria-label="رفوف، الصفحة الرئيسية">
          <span className="brand-mark"><BookOpen size={22} aria-hidden="true" /></span>
          <span className="brand-copy">
            <strong>رفوف</strong>
            <small>ROFOF BOOK</small>
          </span>
        </Link>
        <Link className="legal-back-link" href="/">
          العودة إلى المتجر <ArrowLeft size={16} aria-hidden="true" />
        </Link>
      </header>

      <main className="legal-main shell">
        <nav className="legal-breadcrumb" aria-label="مسار التنقل">
          <Link href="/">الرئيسية</Link>
          <ChevronLeft size={15} aria-hidden="true" />
          <span aria-current="page">{title}</span>
        </nav>

        <section className="legal-hero" aria-labelledby="legal-title">
          <div className="legal-hero-copy">
            <span className="legal-kicker">{eyebrow}</span>
            <h1 id="legal-title">{title}</h1>
            <p>{intro}</p>
            <div className="legal-hero-meta">
              <span className="legal-policy-badge">سياسات المتجر</span>
              <span>آخر تحديث: {updated}</span>
            </div>
          </div>
          <div className="legal-hero-mark" aria-hidden="true">
            <BookOpen size={43} strokeWidth={1.25} />
            <span />
          </div>
        </section>

        <aside className="legal-visit-note" role="note" aria-label={noteTitle}>
          <span className="legal-notice-icon"><Info size={20} aria-hidden="true" /></span>
          <div>
            <strong>{noteTitle}</strong>
            <p>{noteText}</p>
          </div>
        </aside>

        <div className="legal-layout">
          <aside className="legal-index" aria-labelledby="legal-index-title">
            <h2 id="legal-index-title">في هذه الصفحة</h2>
            <nav aria-label={`أقسام ${title}`}>
              <ol>
                {sections.map((section) => (
                  <li key={section.id}>
                    <a href={`#${section.id}`}>{section.title}</a>
                  </li>
                ))}
              </ol>
            </nav>
            <div className="legal-index-note">
              <span>آخر تحديث</span>
              <p>{updated}</p>
            </div>
          </aside>

          <article className="legal-article" aria-label={title}>
            {sections.map((section, index) => (
              <section className="legal-section" id={section.id} key={section.id} aria-labelledby={`${section.id}-title`}>
                <div className="legal-section-heading">
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <h2 id={`${section.id}-title`}>{section.title}</h2>
                </div>
                <div className="legal-section-copy">
                  {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                </div>
              </section>
            ))}
            <div className="legal-article-end">
              <span className="legal-end-rule" aria-hidden="true" />
              <p>{closingText}</p>
              <Link href="/">اكتشف الكتب <ArrowLeft size={15} aria-hidden="true" /></Link>
            </div>
          </article>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
