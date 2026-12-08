import "../../styles/collection-page.css";
import Link from "next/link";
import { BookOpenText } from "lucide-react";

export default function CategoryNotFound() {
  return (
    <main className="collection-not-found">
      <span><BookOpenText size={27} aria-hidden="true" /></span>
      <h1>لم نعثر على هذا التصنيف</h1>
      <p>قد يكون الرابط غير صحيح أو أن هذا التصنيف غير متاح.</p>
      <Link href="/#categories">العودة إلى أقسام الكتب</Link>
    </main>
  );
}
