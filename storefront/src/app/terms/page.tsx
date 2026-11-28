import type { Metadata } from "next";
import Link from "next/link";
import "../styles/terms-page.css";
import { ArrowLeft, BookOpen, ChevronLeft, Info } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { termsLastUpdated, termsSections } from "@/lib/terms-content";

export const metadata: Metadata = {
  title: "الشروط والأحكام | رفوف",
  description: "الشروط والأحكام الخاصة باستخدام متجر رفوف.",
};

export default function TermsPage() {
  return (
    <div className="storefront terms-page">
      <header className="terms-header shell">
        <Link href="/" className="brand terms-brand" aria-label="رفوف، الصفحة الرئيسية">
          <span className="brand-mark"><BookOpen size={22} aria-hidden="true" /></span>
          <span className="brand-copy">
            <strong>رفوف</strong>
            <small>ROFOF BOOK</small>
          </span>
        </Link>
        <Link className="terms-back-link" href="/">
          العودة إلى المتجر <ArrowLeft size={16} aria-hidden="true" />
        </Link>
      </header>

      <main className="terms-main shell">
        <nav className="terms-breadcrumb" aria-label="مسار التنقل">
          <Link href="/">الرئيسية</Link>
          <ChevronLeft size={15} aria-hidden="true" />
          <span aria-current="page">الشروط والأحكام</span>
        </nav>

        <section className="terms-hero" aria-labelledby="terms-title">
          <div className="terms-hero-copy">
            <span className="terms-kicker">دليل استخدام المتجر</span>
            <h1 id="terms-title">الشروط والأحكام</h1>
            <p>كل ما تحتاج معرفته عن الطلب والدفع والتوصيل واستخدام متجر رفوف.</p>
            <div className="terms-hero-meta">
              <span className="terms-policy-badge">سياسات المتجر</span>
              <span>آخر تحديث: {termsLastUpdated}</span>
            </div>
          </div>
          <div className="terms-hero-mark" aria-hidden="true">
            <BookOpen size={43} strokeWidth={1.25} />
            <span />
          </div>
        </section>

        <aside className="terms-visit-note" role="note" aria-label="معلومة للمتسوق">
          <span className="terms-notice-icon"><Info size={20} aria-hidden="true" /></span>
          <div>
            <strong>قبل إتمام طلبك</strong>
            <p>راجع تفاصيل المنتج وعنوان التوصيل وخيارات الدفع الظاهرة ضمن خطوات الطلب.</p>
          </div>
        </aside>

        <div className="terms-layout">
          <aside className="terms-index" aria-labelledby="terms-index-title">
            <h2 id="terms-index-title">في هذه الصفحة</h2>
            <nav aria-label="أقسام الشروط والأحكام">
              <ol>
                {termsSections.map((section) => (
                  <li key={section.id}>
                    <a href={`#${section.id}`}>{section.title}</a>
                  </li>
                ))}
              </ol>
            </nav>
            <div className="terms-index-note">
              <span>آخر تحديث</span>
              <p>{termsLastUpdated}</p>
            </div>
          </aside>

          <article className="terms-article" aria-label="الشروط والأحكام">
            {termsSections.map((section, index) => (
              <section className="terms-section" id={section.id} key={section.id} aria-labelledby={`${section.id}-title`}>
                <div className="terms-section-heading">
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <h2 id={`${section.id}-title`}>{section.title}</h2>
                </div>
                <div className="terms-section-copy">
                  {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                </div>
              </section>
            ))}
            <div className="terms-article-end">
              <span className="terms-end-rule" aria-hidden="true" />
              <p>نشكرك على اختيار رفوف، ونتطلع إلى أن تجد هنا حكايتك القادمة.</p>
              <Link href="/">اكتشف الكتب <ArrowLeft size={15} aria-hidden="true" /></Link>
            </div>
          </article>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
