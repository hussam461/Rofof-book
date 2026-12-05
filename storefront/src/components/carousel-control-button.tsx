import { ArrowLeft, ArrowRight } from "lucide-react";
import type { MouseEventHandler } from "react";

type CarouselControlButtonProps = {
  direction: "next" | "previous";
  ariaLabel: string;
  disabled: boolean;
  onClick: MouseEventHandler<HTMLButtonElement>;
};

const carouselControlButtonClasses = [
  "grid size-9 place-items-center rounded-full border border-carousel-control-border",
  "bg-carousel-control-background text-carousel-control-foreground",
  "cursor-pointer transition-[color,background-color,border-color] duration-[180ms] ease-[ease]",
  "[&:hover:not(:disabled)]:border-primary [&:hover:not(:disabled)]:bg-primary [&:hover:not(:disabled)]:text-primary-foreground",
  "disabled:cursor-not-allowed disabled:opacity-[0.42] [@media(max-width:600px)]:size-8",
].join(" ");

export function CarouselControlButton({
  direction,
  ariaLabel,
  disabled,
  onClick,
}: CarouselControlButtonProps) {
  const Icon = direction === "next" ? ArrowLeft : ArrowRight;

  return (
    <button
      className={carouselControlButtonClasses}
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      disabled={disabled}
    >
      <Icon size={17} aria-hidden="true" />
    </button>
  );
}
