import type { AnnouncementBarSettings } from "@/lib/storefront/types";
import { AnnouncementMarquee } from "@/components/announcement-marquee";

type AnnouncementBarProps = {
  settings: AnnouncementBarSettings;
};

export function AnnouncementBar({ settings }: AnnouncementBarProps) {
  const messages = settings.messages
    .map((message) => message.trim())
    .filter((message) => message.length > 0);

  if (!settings.isEnabled || messages.length === 0) return null;

  return (
    <div className="announcement" role="region" aria-label="إعلانات المتجر">
      <AnnouncementMarquee messages={messages} />
      <span className="sr-only">{messages.join("، ")}</span>
    </div>
  );
}
