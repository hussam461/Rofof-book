import type { Metadata } from "next";
import "../styles/legal-document.css";
import { LegalDocumentPage } from "@/components/legal-document-page";
import { privacyLastUpdated, privacySections } from "@/lib/privacy-content";

export const metadata: Metadata = {
  title: "سياسة الخصوصية | رفوف",
  description: "سياسة الخصوصية الخاصة بمتجر رفوف وكيفية التعامل مع بيانات العملاء.",
};

export default function PrivacyPage() {
  return (
    <LegalDocumentPage
      title="سياسة الخصوصية"
      eyebrow="بياناتك وخصوصيتك"
      intro="نوضح هنا كيفية التعامل مع المعلومات المرتبطة بتصفحك وطلباتك في متجر رفوف."
      updated={privacyLastUpdated}
      noteTitle="خصوصيتك مهمة"
      noteText="نستخدم البيانات اللازمة لتقديم الخدمة والتواصل بشأن الطلب، ونتعامل معها بعناية."
      sections={privacySections}
      closingText="ثقتك وخصوصيتك أساس علاقتنا بك."
    />
  );
}
