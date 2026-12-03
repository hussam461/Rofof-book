"use client";

import { useEffect, useMemo, useState } from "react";
import { Sparkles } from "lucide-react";

type AnnouncementMarqueeProps = {
  messages: readonly string[];
};

const MESSAGE_DISPLAY_DURATION_MS = 4_000;
const SLIDE_TRANSITION_DURATION_MS = 620;

export function AnnouncementMarquee({ messages }: AnnouncementMarqueeProps) {
  const slides = useMemo(
    () => messages.length === 1 ? [messages[0], messages[0]] : [...messages],
    [messages],
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [previousIndex, setPreviousIndex] = useState<number | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = () => {
      setPrefersReducedMotion(mediaQuery.matches);
      if (mediaQuery.matches) {
        setPreviousIndex(null);
        setIsTransitioning(false);
      }
    };

    updateMotionPreference();
    mediaQuery.addEventListener("change", updateMotionPreference);
    return () => mediaQuery.removeEventListener("change", updateMotionPreference);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || slides.length <= 1) return;

    const displayTimer = window.setTimeout(() => {
      setPreviousIndex(activeIndex);
      setActiveIndex((activeIndex + 1) % slides.length);
      setIsTransitioning(true);
    }, MESSAGE_DISPLAY_DURATION_MS);

    return () => window.clearTimeout(displayTimer);
  }, [activeIndex, prefersReducedMotion, slides.length]);

  useEffect(() => {
    if (previousIndex === null) return;

    const transitionTimer = window.setTimeout(() => {
      setPreviousIndex(null);
      setIsTransitioning(false);
    }, SLIDE_TRANSITION_DURATION_MS);

    return () => window.clearTimeout(transitionTimer);
  }, [previousIndex]);

  if (slides.length === 0) return null;

  const nextIndex = (activeIndex + 1) % slides.length;

  return (
    <div className="announcement-marquee" aria-hidden="true">
      <div className={`announcement-slides${isTransitioning ? " announcement-slides--transitioning" : ""}`}>
        {slides.map((message, index) => {
          const position = index === activeIndex
            ? "active"
            : index === previousIndex
              ? "previous"
              : index === nextIndex
                ? "incoming"
                : "hidden";

          return (
            <div className="announcement-slide" data-position={position} key={`${index}-${message}`}>
              <Sparkles size={14} aria-hidden="true" />
              <span>{message}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
