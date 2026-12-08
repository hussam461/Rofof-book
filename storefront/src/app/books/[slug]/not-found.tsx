import "../../styles/book-detail.css";
import Link from "next/link";
import { BookOpenText } from "lucide-react";

export default function BookNotFound() {
  return (
    <main className="book-not-found">
      <span><BookOpenText size={27} aria-hidden="true" /></span>
      <h1>لم نعثر على هذا الكتاب</h1>
      <p>قد يكون الرابط غير صحيح أو أن هذا الكتاب غير متاح حالياً.</p>
      <Link href="/#books">العودة إلى الكتب</Link>
    </main>
  );
}
