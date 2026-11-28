import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import { StoreBrand } from "@/components/store-brand";
import type { StorefrontSettings } from "@/lib/storefront/types";

type SiteFooterProps = {
  settings: StorefrontSettings;
};

export function SiteFooter({ settings }: SiteFooterProps) {
  const { brand, footer } = settings;

  return (
    <footer className="site-footer" id="footer" aria-label={`تذييل متجر ${brand.name}`}>
      <div className="shell footer-main">
        <section className="footer-brand" aria-label={`معلومات متجر ${brand.name}`}>
          <StoreBrand brand={brand} className="footer-brand-link" iconSize={23} />
          <p>{footer.brandDescription}</p>
          <Link className="footer-discover-link" href={footer.discoverHref}>
            {footer.discoverLabel} <ArrowLeft size={16} aria-hidden="true" />
          </Link>
        </section>

        {footer.sections.map((section) => (
          <section className="footer-link-group" aria-labelledby={`footer-group-${section.id}`} key={section.id}>
            <h2 id={`footer-group-${section.id}`}>{section.title}</h2>
            <ul>
              {section.items.map((item) => (
                <li key={item.id}>
                  {item.href ? <Link href={item.href}>{item.label}</Link> : <span className="footer-link-placeholder">{item.label}</span>}
                </li>
              ))}
            </ul>
          </section>
        ))}

        <div className="footer-note">
          <span className="footer-note-icon"><Sparkles size={17} aria-hidden="true" /></span>
          <p>{footer.note}</p>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="shell footer-bottom-inner">
          <span>{footer.copyright}</span>
          <span>{footer.tagline}</span>
        </div>
      </div>
    </footer>
  );
}