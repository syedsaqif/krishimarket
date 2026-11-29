"use client";

import { useTranslations } from "next-intl";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { FloatingShapes, MagneticHover } from "@/components/motion";

export default function NotFound() {
  const t = useTranslations("common");
  const prefersReduced = useReducedMotion();

  return (
    <div className="error-scene relative overflow-hidden flex min-h-[calc(100vh-10rem)] flex-col items-center justify-center gap-4 py-16 text-center">
      <FloatingShapes variant="ambient" />
      <motion.p
        initial={prefersReduced ? false : { opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        className="relative z-10 text-7xl font-bold gradient-text"
      >
        404
      </motion.p>
      <h1 className="relative z-10 text-xl font-semibold">{t("notFound")}</h1>
      <div className="relative z-10 mt-2">
        <MagneticHover>
          <Button asChild className="glow-primary">
            <Link href="/">{t("back")}</Link>
          </Button>
        </MagneticHover>
      </div>
    </div>
  );
}
