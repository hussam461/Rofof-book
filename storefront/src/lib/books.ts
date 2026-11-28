import { demoBooks } from "@/lib/demo-books";
import { literaryBooks } from "@/lib/literary-books";
import type { StoreBook } from "@/lib/storefront/types";

export const allBooks: readonly StoreBook[] = [...demoBooks, ...literaryBooks];