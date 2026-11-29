import { getTranslations } from "next-intl/server";
import { ArrowRight, Check, Sparkles, TrendingUp, Wheat } from "lucide-react";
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
          <FloatingShapes variant="hero" />

          <section className="field-scene">
            <div className="field-copy">
              <h1 className="harvest-title">
                <TextReveal text={t("headline")} />
                <TextReveal
                  text={t("headlineAccent")}
                  delay={0.2}
                  className="text-amber-200/95"
                />
              </h1>

              <RevealSlide direction="up" delay={0.32}>
                <p className="mt-7 max-w-xl text-lg leading-8 text-muted-foreground sm:text-xl">
                  {t("subtitle")}
                </p>
              </RevealSlide>

              <RevealSlide direction="up" delay={0.44}>
                <div className="mt-9 flex flex-wrap gap-3">
                  <MagneticHover>
                    <Link
                      href="/register"
                      className="inline-flex h-11 items-center gap-2 rounded-sm bg-primary px-5 text-sm font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5"
                    >
                      {t("ctaPutLot")} <ArrowRight className="h-4 w-4" />
                    </Link>
                  </MagneticHover>
                  <MagneticHover>
                    <Link
                      href="/lots"
                      className="inline-flex h-11 items-center gap-2 rounded-sm border border-primary/30 bg-transparent px-5 text-sm font-semibold text-primary hover:bg-secondary"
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
                  <span className="inline-block h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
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
        <section className="relative border-b border-border/70 bg-secondary/40 px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-7xl">
            <ScrollReveal>
              <div className="grid gap-10 lg:grid-cols-[0.7fr_1.3fr] lg:items-end">
                <RevealItem>
                  <h2 className="mt-3 max-w-md font-display text-4xl leading-tight sm:text-5xl">
                    {t("twoSidesHeadline")}
                  </h2>
                </RevealItem>
                <RevealItem>
                  <p className="max-w-xl text-lg leading-8 text-muted-foreground">
                    {t("twoSidesDesc")}
                  </p>
                </RevealItem>
              </div>
            </ScrollReveal>

            <ScrollReveal stagger={0.14} className="people-grid mt-12 grid gap-6 md:grid-cols-2">
              <RevealItem>
                <GlowCard className="h-full p-6 sm:p-8 surface-elevated">
                  <div className="people-panel people-grower">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-3xl">{t("forFarmers")}</h3>
                      <Wheat className="h-7 w-7 text-accent" />
                    </div>
                    <p className="mt-4">{t("forFarmersDesc")}</p>
                    <ul className="mt-7 space-y-3 text-sm">
                      <li className="flex gap-3">
                        <Check className="h-5 w-5 shrink-0 text-accent" />
                        {t("farmerPts1")}
                      </li>
                      <li className="flex gap-3">
                        <Check className="h-5 w-5 shrink-0 text-accent" />
                        {t("farmerPts2")}
                      </li>
                      <li className="flex gap-3">
                        <Check className="h-5 w-5 shrink-0 text-accent" />
                        {t("farmerPts3")}
                      </li>
                    </ul>
                    <Link
                      href="/register"
                      className="group/cta mt-8 inline-flex items-center gap-2 font-semibold link-underline-draw"
                    >
                      {t("startSelling")}{" "}
                      <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover/cta:translate-x-1" />
                    </Link>
                  </div>
                </GlowCard>
              </RevealItem>

              <RevealItem>
                <GlowCard
                  className="h-full p-6 sm:p-8 surface-elevated"
                  glowColor="hsl(var(--accent) / 0.14)"
                >
                  <div className="people-panel people-buyer">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-3xl">{t("forBuyers")}</h3>
                      <TrendingUp className="h-7 w-7 text-accent" />
                    </div>
                    <p className="mt-4">{t("forBuyersDesc")}</p>
                    <ul className="mt-7 space-y-3 text-sm">
                      <li className="flex gap-3">
                        <Check className="h-5 w-5 shrink-0 text-accent" />
                        {t("buyerPts1")}
                      </li>
                      <li className="flex gap-3">
                        <Check className="h-5 w-5 shrink-0 text-accent" />
                        {t("buyerPts2")}
                      </li>
                      <li className="flex gap-3">
                        <Check className="h-5 w-5 shrink-0 text-accent" />
                        {t("buyerPts3")}
                      </li>
                    </ul>
                    <Link
                      href="/register"
                      className="group/cta mt-8 inline-flex items-center gap-2 font-semibold link-underline-draw"
                    >
                      {t("startBuying")}{" "}
                      <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover/cta:translate-x-1" />
                    </Link>
                  </div>
                </GlowCard>
              </RevealItem>
            </ScrollReveal>
          </div>
        </section>

        {/* ── How It Works ─────────────────────────────────────────────── */}
        <section className="topographic-bg px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-7xl">
            <RevealSlide direction="up">
              <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                <Sparkles className="h-4 w-4 text-accent" />
                <p>{t("howWorksLabel")}</p>
              </div>
            </RevealSlide>

            <div className="mt-6">
              <HowItWorksLine />
              <ScrollReveal
                stagger={0.14}
                className="grid gap-0 border-y border-border/70 md:grid-cols-3"
              >
                <RevealItem>
                  <div className="group h-full border-b border-border/70 py-8 transition-colors hover:bg-card/55 md:border-b-0 md:border-r md:px-8 md:first:pl-4">
                    <span className="font-display text-4xl text-accent transition-transform duration-300 inline-block group-hover:scale-110">
                      0<Counter value={1} duration={0.6} formatIndian={false} />
                    </span>
                    <h3 className="mt-5 text-lg font-bold group-hover:text-primary transition-colors">
                      {t("step1Title")}
                    </h3>
                    <p className="mt-2 max-w-xs leading-7 text-muted-foreground">
                      {t("step1Desc")}
                    </p>
                  </div>
                </RevealItem>
                <RevealItem>
                  <div className="group h-full border-b border-border/70 py-8 transition-colors hover:bg-card/55 md:border-b-0 md:border-r md:px-8">
                    <span className="font-display text-4xl text-accent transition-transform duration-300 inline-block group-hover:scale-110">
                      0<Counter value={2} duration={0.75} formatIndian={false} />
                    </span>
                    <h3 className="mt-5 text-lg font-bold group-hover:text-primary transition-colors">
                      {t("step2Title")}
                    </h3>
                    <p className="mt-2 max-w-xs leading-7 text-muted-foreground">
                      {t("step2Desc")}
                    </p>
                  </div>
                </RevealItem>
                <RevealItem>
                  <div className="group h-full border-b border-border/70 py-8 transition-colors hover:bg-card/55 md:border-b-0 md:px-8 md:last:pr-4">
                    <span className="font-display text-4xl text-accent transition-transform duration-300 inline-block group-hover:scale-110">
                      0<Counter value={3} duration={0.9} formatIndian={false} />
                    </span>
                    <h3 className="mt-5 text-lg font-bold group-hover:text-primary transition-colors">
                      {t("step3Title")}
                    </h3>
                    <p className="mt-2 max-w-xs leading-7 text-muted-foreground">
                      {t("step3Desc")}
                    </p>
                  </div>
                </RevealItem>
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* ── Bottom CTA with Parallax & Ambient Glow ──────────────────── */}
        <ParallaxSection speed={0.18} className="bg-primary text-primary-foreground">
          <section className="relative px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
            <FloatingShapes variant="cta" />
            <div className="relative z-10 mx-auto flex max-w-7xl flex-col gap-8 md:flex-row md:items-end md:justify-between">
              <RevealSlide direction="right">
                <div>
                  <h2 className="mt-3 max-w-2xl font-display text-4xl leading-tight sm:text-5xl">
                    {t("ctaHeadline")}
                  </h2>
                </div>
              </RevealSlide>
              <RevealSlide direction="left" delay={0.1}>
                <div className="flex shrink-0 flex-wrap gap-3">
                  <MagneticHover>
                    <Link
                      href="/register"
                      className="inline-flex h-11 items-center gap-2 rounded-lg bg-accent px-5 text-sm font-bold text-accent-foreground shadow-lg transition-all hover:bg-accent/90 glow-accent"
                    >
                      {t("ctaJoin")} <ArrowRight className="h-4 w-4" />
                    </Link>
                  </MagneticHover>
                  <MagneticHover>
                    <Link
                      href="/prices"
                      className="inline-flex h-11 items-center rounded-lg border border-primary-foreground/35 bg-primary-foreground/5 px-5 text-sm font-semibold backdrop-blur-sm transition-colors hover:bg-primary-foreground/15"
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
