"use client";

import { useState } from "react";

type BookDetailDescriptionProps = {
  description: string;
};

const COLLAPSED_WORD_COUNT = 48;

export function BookDetailDescription({ description }: BookDetailDescriptionProps) {
  const [expanded, setExpanded] = useState(false);
  const words = description.trim().split(/\s+/);
  const canExpand = words.length > COLLAPSED_WORD_COUNT;
  const visibleText = expanded || !canExpand
    ? description
    : `${words.slice(0, COLLAPSED_WORD_COUNT).join(" ")}…`;

  return (
    <div className="book-detail-description">
      <p>{visibleText}</p>
      {canExpand && (
        <button type="button" onClick={() => setExpanded((current) => !current)} aria-expanded={expanded}>
          {expanded ? "عرض أقل" : "عرض المزيد"}
        </button>
      )}
    </div>
  );
}
