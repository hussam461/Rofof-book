import "../../styles/collection-page.css";
import Link from "next/link";
import { BookOpenText } from "lucide-react";

export default function CollectionNotFound() {
  return (
    <main className="collection-not-found">
      <span><BookOpenText size={27} aria-hidden="true" /></span>
      <h1>لم نعثر على هذه المجموعة</h1>
      <p>قد يكون الرابط غير صحيح أو أن هذه المجموعة غير متاحة.</p>
      <Link href="/editorial-collections">تصفّح المجموعات التحريرية</Link>
    </main>
  );
}
