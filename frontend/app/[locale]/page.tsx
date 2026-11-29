import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { ArrowRight, Check } from "lucide-react";
import { HarvestMotion } from "@/components/harvest-motion";
import { Link } from "@/i18n/navigation";
import {
  Counter,
  FloatingShapes,
  GlowCard,
  MagneticHover,
  ParallaxSection,
  RevealItem,
  RevealSlide,
  ScrollReveal,
  TextReveal,
} from "@/components/motion";
import { HowItWorksLine } from "@/components/home/how-it-works-line";

export default async function Home() {
  const t = await getTranslations("home");
  const common = await getTranslations("common");

  return (
    <HarvestMotion>
      <div>
        {/* ── Hero + Floating Market Ledger ────────────────────────────── */}
        <div className="field-opening">
          <div className="field-landscape" aria-hidden="true" />
          <div className="field-mesh" aria-hidden="true" />
          <FloatingShapes variant="hero" className="field-ambient" />

          <section className="field-scene">
            <div className="field-copy">
              <h1 className="harvest-title">
                <TextReveal text={t("headline")} className="harvest-title-line" />
                <TextReveal
                  text={t("headlineAccent")}
                  delay={0.2}
                  className="harvest-title-line"
                />
              </h1>

              <RevealSlide direction="up" delay={0.32}>
                <p className="field-summary">
                  {t("subtitle")}
                </p>
              </RevealSlide>

              <RevealSlide direction="up" delay={0.44}>
                <div className="field-actions">
                  <MagneticHover>
                    <Link
                      href="/register"
                      className="field-button field-button-primary"
                    >
                      {t("ctaPutLot")} <ArrowRight className="h-4 w-4" />
                    </Link>
                  </MagneticHover>
                  <MagneticHover>
                    <Link
                      href="/lots"
                      className="field-button field-button-secondary"
                    >
                      {t("ctaBrowse")}
                    </Link>
                  </MagneticHover>
                </div>
              </RevealSlide>
            </div>
          </section>

          <RevealSlide direction="up" delay={0.25}>
            <section
              id="market-board"
              className="market-ledger animated-gradient-border"
              aria-labelledby="market-heading"
            >
              <header>
                <p className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
                  {t("boardSample")}
                </p>
                <h2 id="market-heading">{t("boardSubtitle")}</h2>
                <span>{t("boardGrade")}</span>
              </header>
              <div className="ledger-quote">
                <p>{t("boardRangeLabel")}</p>
                <strong className="gradient-text">
                  <Counter value={2480} prefix="₹" duration={1.2} />
                </strong>{" "}
                <span>{common("perQuintal")}</span>
                <Link href="/prices" className="group/link">
                  {t("ctaPrices")}{" "}
                  <ArrowRight
                    size={16}
                    className="transition-transform duration-200 group-hover/link:translate-x-1"
                  />
                </Link>
              </div>
              <dl>
                <div>
                  <dt>{t("boardFarmerAsk")}</dt>
                  <dd>
                    <Counter value={2350} prefix="₹" duration={1.0} />
                  </dd>
                </div>
                <div>
                  <dt>{t("boardBuyerRange")}</dt>
                  <dd>₹2,400–2,520</dd>
                </div>
                <div>
                  <dt>{t("boardAvailable")}</dt>
                  <dd>
                    <Counter value={18} duration={0.9} />{" "}
                    {common("perQuintal").replace(/^\/\s*/, "")}
                  </dd>
                </div>
                <div>
                  <dt>{t("boardMovement")}</dt>
                  <dd>{t("boardMovementRange")}</dd>
                </div>
              </dl>
            </section>
          </RevealSlide>
        </div>

        {/* ── Two Sides: Farmers & Buyers ──────────────────────────────── */}
        <section className="home-roles home-section">
          <div className="home-frame">
            <ScrollReveal>
              <div className="home-section-intro">
                <RevealItem>
                  <h2 className="home-display">
                    {t("twoSidesHeadline")}
                  </h2>
                </RevealItem>
                <RevealItem>
                  <p className="home-intro-copy">
                    {t("twoSidesDesc")}
                  </p>
                </RevealItem>
              </div>
            </ScrollReveal>

            <ScrollReveal stagger={0.14} className="people-grid">
              {(["grower", "buyer"] as const).map((role) => {
                const farmer = role === "grower";
                const points = farmer
                  ? [t("farmerPts1"), t("farmerPts2"), t("farmerPts3")]
                  : [t("buyerPts1"), t("buyerPts2"), t("buyerPts3")];

                return (
                  <RevealItem key={role}>
                    <GlowCard
                      className="people-card h-full"
                      glowColor="hsl(var(--primary) / 0.07)"
                    >
                      <article className={`people-panel people-${role}`}>
                        <div className="people-photo">
                          <Image
                            src={`/onion-${role}.webp`}
                            alt={farmer ? t("farmerPhotoAlt") : t("buyerPhotoAlt")}
                            fill
                            sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1264px) 48vw, 588px"
                          />
                        </div>
                        <div className="people-copy">
                          <h3 className="home-display">{farmer ? t("forFarmers") : t("forBuyers")}</h3>
                          <p>{farmer ? t("forFarmersDesc") : t("forBuyersDesc")}</p>
                          <ul>
                            {points.map((point) => (
                              <li key={point}>
                                <Check aria-hidden="true" />
                                {point}
                              </li>
                            ))}
                          </ul>
                          <Link href="/register" className="people-action group/cta link-underline-draw">
                            {farmer ? t("startSelling") : t("startBuying")}
                            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover/cta:translate-x-1" aria-hidden="true" />
                          </Link>
                        </div>
                      </article>
                    </GlowCard>
                  </RevealItem>
                );
              })}
            </ScrollReveal>
          </div>
        </section>

        {/* ── How It Works ─────────────────────────────────────────────── */}
        <section className="home-section home-steps">
          <div className="home-frame">
            <RevealSlide direction="up">
              <h2 className="home-display">{t("howWorksLabel")}</h2>
            </RevealSlide>

            <div className="home-step-track">
              <HowItWorksLine />
              <ScrollReveal
                stagger={0.14}
                className="home-step-grid"
              >
                <RevealItem>
                  <div className="group home-step">
                    <span className="home-step-number transition-transform duration-300 group-hover:scale-110">
                      0<Counter value={1} duration={0.6} formatIndian={false} />
                    </span>
                    <h3 className="home-step-title transition-colors group-hover:text-primary">
                      {t("step1Title")}
                    </h3>
                    <p className="home-step-copy">
                      {t("step1Desc")}
                    </p>
                  </div>
                </RevealItem>
                <RevealItem>
                  <div className="group home-step">
                    <span className="home-step-number transition-transform duration-300 group-hover:scale-110">
                      0<Counter value={2} duration={0.75} formatIndian={false} />
                    </span>
                    <h3 className="home-step-title transition-colors group-hover:text-primary">
                      {t("step2Title")}
                    </h3>
                    <p className="home-step-copy">
                      {t("step2Desc")}
                    </p>
                  </div>
                </RevealItem>
                <RevealItem>
                  <div className="group home-step">
                    <span className="home-step-number transition-transform duration-300 group-hover:scale-110">
                      0<Counter value={3} duration={0.9} formatIndian={false} />
                    </span>
                    <h3 className="home-step-title transition-colors group-hover:text-primary">
                      {t("step3Title")}
                    </h3>
                    <p className="home-step-copy">
                      {t("step3Desc")}
                    </p>
                  </div>
                </RevealItem>
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* ── Bottom CTA with Parallax & Ambient Glow ──────────────────── */}
        <ParallaxSection speed={0.18} className="home-close">
          <section className="relative home-section">
            <FloatingShapes variant="cta" className="field-ambient" />
            <div className="relative home-frame home-close-content">
              <RevealSlide direction="right">
                <div>
                  <h2 className="home-display">
                    {t("ctaHeadline")}
                  </h2>
                </div>
              </RevealSlide>
              <RevealSlide direction="left" delay={0.1}>
                <div className="flex shrink-0 flex-wrap gap-3">
                  <MagneticHover>
                    <Link
                      href="/register"
                      className="field-button field-button-primary"
                    >
                      {t("ctaJoin")} <ArrowRight className="h-4 w-4" />
                    </Link>
                  </MagneticHover>
                  <MagneticHover>
                    <Link
                      href="/prices"
                      className="field-button field-button-secondary"
                    >
                      {t("ctaPrices")}
                    </Link>
                  </MagneticHover>
                </div>
              </RevealSlide>
            </div>
          </section>
        </ParallaxSection>
      </div>
    </HarvestMotion>
  );
}
