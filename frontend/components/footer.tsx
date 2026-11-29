import { getTranslations } from "next-intl/server";
import { BrandMark } from "@/components/brand-mark";
import { Link } from "@/i18n/navigation";
import { RevealSlide } from "@/components/motion/scroll-reveal";

export async function Footer() {
  const t = await getTranslations("footer");

  return (
    <footer className="relative border-t border-border/50 bg-card/55 backdrop-blur-sm">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/35 to-transparent"
      />
      <RevealSlide direction="up">
        <div className="w-full max-w-7xl mx-auto flex flex-col items-center gap-3 px-4 py-6 sm:flex-row sm:justify-between sm:px-6">
          {/* Brand */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <BrandMark size={20} />
            <span>{t("rights", { year: new Date().getFullYear() })}</span>
          </div>

          {/* Legal links */}
          <nav className="flex items-center gap-4 text-xs" aria-label="Footer navigation">
            <Link
              href="/privacy"
              className="link-underline-draw text-muted-foreground transition-colors hover:text-foreground"
            >
              {t("privacy")}
            </Link>
            <span className="text-border" aria-hidden="true">·</span>
            <Link
              href="/terms"
              className="link-underline-draw text-muted-foreground transition-colors hover:text-foreground"
            >
              {t("terms")}
            </Link>
          </nav>
        </div>
      </RevealSlide>
    </footer>
  );
}
