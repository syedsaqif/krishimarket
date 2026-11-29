import { getTranslations } from "next-intl/server";
import { BrandMark } from "@/components/brand-mark";
import { Link } from "@/i18n/navigation";
import { RevealSlide } from "@/components/motion/scroll-reveal";

export async function Footer() {
  const t = await getTranslations("footer");

  return (
    <footer className="border-t border-border/65 bg-card">
      <RevealSlide direction="up">
        <div className="site-frame flex flex-col items-start gap-4 py-6 sm:flex-row sm:items-center sm:justify-between">
          {/* Brand */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <BrandMark size={20} />
            <span>{t("rights", { year: new Date().getFullYear() })}</span>
          </div>

          {/* Legal links */}
          <nav className="flex items-center gap-4 text-sm" aria-label="Footer navigation">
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
