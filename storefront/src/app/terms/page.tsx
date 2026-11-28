import type { Metadata } from "next";
import "../styles/legal-document.css";
import { LegalDocumentPage } from "@/components/legal-document-page";
import { termsLastUpdated, termsSections } from "@/lib/terms-content";

export const metadata: Metadata = {
  title: "الشروط والأحكام | رفوف",
  description: "الشروط والأحكام الخاصة باستخدام متجر رفوف.",
};

export default function TermsPage() {
  return (
    <LegalDocumentPage
      title="الشروط والأحكام"
      eyebrow="دليل استخدام المتجر"
      intro="كل ما تحتاج معرفته عن الطلب والدفع والتوصيل واستخدام متجر رفوف."
      updated={termsLastUpdated}
      noteTitle="قبل إتمام طلبك"
      noteText="راجع تفاصيل المنتج وعنوان التوصيل وخيارات الدفع الظاهرة ضمن خطوات الطلب."
      sections={termsSections}
      closingText="نشكرك على اختيار رفوف، ونتطلع إلى أن تجد هنا حكايتك القادمة."
    />
  );
}