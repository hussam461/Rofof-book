"use client";

import { useActionState } from "react";
import { Trash2 } from "lucide-react";
import { deleteAdminCategory, type CategoryActionState } from "../actions";

const initialState: CategoryActionState = { message: null };

export function DeleteCategoryButton({ categoryId, categoryName }: { categoryId: string; categoryName: string }) {
  const [state, action, pending] = useActionState(deleteAdminCategory, initialState);

  return (
    <div className="flex flex-col items-start gap-2">
      <form action={action} onSubmit={(event) => {
        if (!window.confirm(`هل تريد حذف التصنيف «${categoryName}»؟`)) event.preventDefault();
      }}>
        <input name="id" type="hidden" value={categoryId} />
        <button className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-destructive/25 px-3 text-sm font-semibold text-destructive transition hover:bg-destructive/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-wait disabled:opacity-60" type="submit" disabled={pending} aria-busy={pending}>
          <Trash2 size={16} aria-hidden="true" />
          {pending ? "جارٍ الحذف…" : "حذف التصنيف"}
        </button>
      </form>
      {state.message && <p className="max-w-lg text-sm leading-6 text-destructive" role="alert">{state.message}</p>}
    </div>
  );
}
