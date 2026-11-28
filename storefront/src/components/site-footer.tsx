import Link from "next/link";
import { ArrowLeft, BookOpen, Sparkles } from "lucide-react";

const footerSections = [
  {
    title: "تواصل معنا",
    items: [
      { label: "اتصل بنا" },
      { label: "راسلنا عبر واتساب" },
      { label: "تابعنا على إنستغرام" },
      { label: "راسلنا بالبريد" },
    ],
  },
  {
    title: "معلومات تهمك",
    items: [
      { label: "الأسئلة الشائعة" },
      { label: "الشروط والأحكام", href: "/terms" },
      { label: "سياسة الخصوصية", href: "/privacy" },
      { label: "سياسة الدفع" },
      { label: "سياسة التوصيل" },
      { label: "الاسترجاع" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="site-footer" id="footer" aria-labelledby="footer-title">
      <div className="shell footer-main">
        <section className="footer-brand" aria-labelledby="footer-title">
          <Link href="/" className="brand footer-brand-link" aria-label="رفوف، الصفحة الرئيسية">
            <span className="brand-mark"><BookOpen size={23} aria-hidden="true" /></span>
            <span className="brand-copy">
              <strong id="footer-title">رفوف</strong>
              <small>ROFOF BOOK</small>
            </span>
          </Link>
          <p>رفّك الأقرب إلى الحكايات التي تحبها. اختر كتابك القادم، واترك للقراءة أن تأخذك بعيدًا.</p>
          <Link className="footer-discover-link" href="#books">
            ابدأ اكتشاف الكتب <ArrowLeft size={16} aria-hidden="true" />
          </Link>
        </section>

        {footerSections.map(({ title, items }, index) => (
          <section className="footer-link-group" aria-labelledby={`footer-group-${index}`} key={title}>
            <h2 id={`footer-group-${index}`}>{title}</h2>
            <ul>
              {items.map(({ label, href }) => (
                <li key={label}>
                  {href ? <Link href={href}>{label}</Link> : <span className="footer-link-placeholder">{label}</span>}
                </li>
              ))}
            </ul>
          </section>
        ))}

        <div className="footer-note">
          <span className="footer-note-icon"><Sparkles size={17} aria-hidden="true" /></span>
          <p>تسوّق براحة، والدفع عند الاستلام.</p>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="shell footer-bottom-inner">
          <span>© ٢٠٢٦ رفوف بوك</span>
          <span>حكاية جديدة تبدأ من رفّك</span>
        </div>
      </div>
    </footer>
  );
}
