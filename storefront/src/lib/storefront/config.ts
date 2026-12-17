import type { StorefrontConfig, StorefrontSettings } from "@/lib/storefront/types";

/** Store identity and presentation copy that are not managed by the admin panel. */
export const storefrontConfig: StorefrontConfig = {
  hero: {
    kicker: "حكايتك القادمة أقرب مما تتخيل",
    titlePrimary: "في رفوف، لكل قارئ",
    titleAccent: "حكاية تشبهه",
    description: "تصفّح كتباً اخترناها بمحبة، وابدأ رحلتك من هنا.",
    actionLabel: "اكتشف الكتب",
    actionHref: "#catalog",
    imageSrc: "/images/rofof-home-banner.svg",
    imageAlt: "رسم لكتاب مفتوح وكتب من رفوف",
  },
  navigation: [
    { id: "home", label: "الرئيسية", href: "/", iconKey: "house", active: true },
    { id: "categories", label: "أقسام الكتب", href: "/#catalog", iconKey: "layout-grid", showChevron: true },
    { id: "editorial-collections", label: "المجموعات", href: "/editorial-collections", iconKey: "book-open" },
    { id: "series", label: "السلاسل", href: "/series", iconKey: "book-open" },
    { id: "offers", label: "عروض وخصومات", href: "/offers", iconKey: "tag" },
    { id: "about", label: "من نحن", href: "/about", iconKey: "circle-help" },
  ],
};

export const storefrontSettings: StorefrontSettings = {
  announcementBar: {
    isEnabled: true,
    messages: ["تسوّق براحة — الدفع عند الاستلام", "اكتشف حكايتك القادمة مع رفوف"],
  },
  brand: {
    name: "رفوف",
    wordmark: "ROFOF BOOK",
    logoUrl: null,
  },
  footer: {
    brandDescription: "رفّك الأقرب إلى الحكايات التي تحبها. اختر كتابك القادم، واترك للقراءة أن تأخذك بعيدًا.",
    sections: [
      {
        id: "information",
        title: "معلومات تهمك",
        items: [
          { id: "about", label: "من نحن", href: "/about" },
          { id: "terms", label: "الشروط والأحكام", href: "/terms" },
          { id: "privacy", label: "سياسة الخصوصية", href: "/privacy" },
        ],
      },
    ],
    note: "تسوّق براحة، والدفع عند الاستلام.",
    copyright: "© ٢٠٢٦ رفوف بوك",
    tagline: "حكاية جديدة تبدأ من رفّك",
  },
};
