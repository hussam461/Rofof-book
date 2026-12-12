"use client";

import Image from "next/image";
import { useState } from "react";
import { useFormStatus } from "react-dom";
import { arrayMove, move } from "@dnd-kit/helpers";
import { DragDropProvider, type DragEndEvent } from "@dnd-kit/react";
import { isSortable, useSortable } from "@dnd-kit/react/sortable";
import { ArrowDownUp, FolderTree, GripVertical, Layers, RotateCcw } from "lucide-react";
import { saveHomepageSectionOrder } from "../actions";

type HomepageSection = {
  id: string;
  sectionType: "category" | "editorial_collection";
  title: string;
  imageUrl: string | null;
  isPublished: boolean;
  detail: string;
};

type HomepageSectionsEditorProps = {
  sections: HomepageSection[];
};

export function HomepageSectionsEditor({ sections: initialSections }: HomepageSectionsEditorProps) {
  const [sections, setSections] = useState(initialSections);
  const [positionDrafts, setPositionDrafts] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const originalIds = initialSections.map(({ id }) => id);
  const sectionIds = sections.map(({ id }) => id);
  const hasChanges = sectionIds.some((id, index) => id !== originalIds[index]);

  function handleDragEnd(event: DragEndEvent) {
    if (event.canceled) return;
    const source = event.operation.source;
    if (isSortable(source)) {
      const movedTitle = sections.find(({ id }) => id === source.id)?.title;
      if (movedTitle && source.initialIndex !== source.index) {
        setFeedback(`نُقل ${movedTitle} إلى الموضع ${source.index + 1}. احفظ الترتيب لتطبيقه.`);
      }
    }
    setSections((current) => move(current, event));
    setPositionDrafts({});
  }

  function applyPosition(sectionId: string) {
    const requestedPosition = Number(positionDrafts[sectionId]);
    if (!Number.isInteger(requestedPosition) || requestedPosition < 1 || requestedPosition > sections.length) {
      setFeedback(`أدخل موضعًا من 1 إلى ${sections.length}.`);
      return;
    }

    const currentIndex = sections.findIndex(({ id }) => id === sectionId);
    const targetIndex = requestedPosition - 1;
    if (currentIndex === -1 || currentIndex === targetIndex) {
      setFeedback("العنصر موجود بالفعل في هذا الموضع.");
      return;
    }

    setSections((current) => arrayMove(current, currentIndex, targetIndex));
    setPositionDrafts({});
    setFeedback(`نُقل العنصر إلى الموضع ${requestedPosition}. احفظ الترتيب لتطبيقه.`);
  }

  function resetOrder() {
    setSections(initialSections);
    setPositionDrafts({});
    setFeedback("");
  }

  if (initialSections.length === 0) {
    return (
      <section aria-labelledby="home-section-order-heading">
        <h2 className="text-base font-bold text-foreground" id="home-section-order-heading">ترتيب الأقسام</h2>
        <div className="mt-3 rounded-2xl border border-dashed border-border bg-card px-5 py-12 text-center">
          <h3 className="text-base font-bold text-foreground">لا توجد أقسام مرتبة بعد</h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            ستظهر الأقسام الرئيسية والمجموعات المصوّرة تلقائيًا هنا عند إنشائها وإضافة صورة للمجموعة.
          </p>
        </div>
      </section>
    );
  }

  return (
    <form action={saveHomepageSectionOrder} onSubmit={() => setIsSaving(true)}>
      <input type="hidden" name="section_ids" value={JSON.stringify(sectionIds)} />
      <section aria-labelledby="home-section-order-heading">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-foreground" id="home-section-order-heading">ترتيب الأقسام</h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              اسحب المقبض للترتيب، أو أدخل رقم الموضع ثم اضغط «نقل». عند النقل إلى موضع جديد، تتحرك العناصر الواقعة بينهما تلقائيًا.
            </p>
          </div>
          <span className="text-xs font-medium text-muted-foreground">عدد العناصر: {sections.length}</span>
        </div>

        <p className="sr-only" id="homepage-order-keyboard-help">
          لإعادة الترتيب بلوحة المفاتيح، ركّز على مقبض العنصر واضغط مسافة، ثم استخدم الأسهم، واضغط مسافة لتثبيت الموضع.
        </p>

        <DragDropProvider onDragEnd={handleDragEnd}>
          <ol className="grid list-none gap-3 p-0" aria-describedby="homepage-order-keyboard-help">
            {sections.map((section, index) => (
              <SortableSectionRow
                key={section.id}
                section={section}
                index={index}
                count={sections.length}
                disabled={isSaving}
                positionValue={positionDrafts[section.id] ?? String(index + 1)}
                onPositionChange={(value) => {
                  setPositionDrafts((current) => ({ ...current, [section.id]: value }));
                  setFeedback("");
                }}
                onApplyPosition={() => applyPosition(section.id)}
              />
            ))}
          </ol>
        </DragDropProvider>

        <p className="mt-3 min-h-6 text-sm text-muted-foreground" role="status" aria-live="polite">
          {feedback || (hasChanges ? "هناك تغييرات لم تحفظ بعد." : "يظهر أول عنصر بعد البانر.")}
        </p>

        <div className="sticky bottom-3 z-10 mt-3 flex justify-end gap-2 rounded-xl border border-border bg-card/95 p-3 shadow-sm backdrop-blur">
          <button
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-border px-4 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
            type="button"
            onClick={resetOrder}
            disabled={!hasChanges || isSaving}
          >
            <RotateCcw size={16} aria-hidden="true" />
            إلغاء التغييرات
          </button>
          <SaveOrderButton hasChanges={hasChanges} />
        </div>
      </section>
    </form>
  );
}

function SortableSectionRow({
  section,
  index,
  count,
  disabled,
  positionValue,
  onPositionChange,
  onApplyPosition,
}: {
  section: HomepageSection;
  index: number;
  count: number;
  disabled: boolean;
  positionValue: string;
  onPositionChange: (value: string) => void;
  onApplyPosition: () => void;
}) {
  const { ref, handleRef, isDragging, isDropTarget } = useSortable({ id: section.id, index, disabled });
  const isCollection = section.sectionType === "editorial_collection";
  const Icon = isCollection ? Layers : FolderTree;

  return (
    <li
      ref={ref}
      className={`list-none rounded-2xl border bg-card p-4 transition-colors sm:p-5 ${isDropTarget ? "border-primary/60 bg-primary/5" : "border-border"} ${isDragging ? "opacity-60" : ""}`}
      aria-roledescription="عنصر قابل لإعادة الترتيب"
    >
      <article className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <button
            ref={handleRef}
            className="inline-flex size-10 shrink-0 touch-none cursor-grab items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:cursor-grabbing"
            type="button"
            aria-label={`اسحب لإعادة ترتيب ${section.title}`}
            aria-describedby="homepage-order-keyboard-help"
            title="اسحب لإعادة الترتيب"
          >
            <GripVertical size={19} aria-hidden="true" />
          </button>
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-bold text-primary" aria-label={`الموضع ${index + 1}`}>
            {index + 1}
          </span>
          <div className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl border border-border bg-muted text-primary sm:size-16">
            {section.imageUrl
              ? <Image className="object-cover" src={section.imageUrl} alt="" fill sizes="64px" />
              : <Icon size={22} aria-hidden="true" />}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-sm font-bold text-foreground">{section.title}</h3>
              <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">{section.detail}</span>
              {!section.isPublished && <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-900">مسودة · لن تظهر للزوار</span>}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-border pt-3 sm:border-0 sm:pt-0">
          <label className="text-xs font-medium text-muted-foreground" htmlFor={`homepage-position-${section.id}`}>الموضع</label>
          <input
            className="h-10 w-20 rounded-lg border border-border bg-background px-2 text-center text-sm font-semibold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            id={`homepage-position-${section.id}`}
            type="number"
            min={1}
            max={count}
            step={1}
            inputMode="numeric"
            value={positionValue}
            disabled={disabled}
            onChange={(event) => onPositionChange(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                onApplyPosition();
              }
            }}
          />
          <button
            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-border px-3 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            type="button"
            onClick={onApplyPosition}
            disabled={disabled}
            aria-label={`نقل ${section.title} إلى الموضع ${positionValue}`}
          >
            <ArrowDownUp size={15} aria-hidden="true" />
            نقل
          </button>
        </div>
      </article>
    </li>
  );
}

function SaveOrderButton({ hasChanges }: { hasChanges: boolean }) {
  const { pending } = useFormStatus();

  return (
    <button
      className="inline-flex min-h-10 items-center justify-center rounded-lg bg-primary px-5 text-sm font-bold text-primary-foreground transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
      type="submit"
      disabled={!hasChanges || pending}
    >
      {pending ? "جارٍ حفظ الترتيب…" : "حفظ الترتيب"}
    </button>
  );
}
