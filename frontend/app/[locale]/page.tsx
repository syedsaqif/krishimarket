import { getTranslations } from "next-intl/server";
import { ArrowRight, Check, TrendingUp, Wheat } from "lucide-react";
import { HarvestMotion } from "@/components/harvest-motion";
import { Link } from "@/i18n/navigation";


export default async function Home() {
  const t = await getTranslations("home");

  const common = await getTranslations("common");
  return (
    <HarvestMotion>
    <div>
      <div className="field-opening">
        <div className="field-landscape" aria-hidden="true" />
        <div className="field-foreground" aria-hidden="true" />
        <section className="field-scene">
          <div className="field-copy">
              <h1 className="harvest-title">
                <span>{t("headline")}</span>{" "}
                <span>{t("headlineAccent")}</span>
              </h1>
              <p className="mt-7 max-w-xl text-lg leading-8 text-muted-foreground sm:text-xl">{t("subtitle")}</p>
              <div className="mt-9 flex flex-wrap gap-3"><Link href="/register" className="inline-flex h-11 items-center gap-2 rounded-sm bg-primary px-5 text-sm font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5">{t("ctaPutLot")} <ArrowRight className="h-4 w-4" /></Link><Link href="/lots" className="inline-flex h-11 items-center gap-2 rounded-sm border border-primary/30 bg-transparent px-5 text-sm font-semibold text-primary hover:bg-secondary">{t("ctaBrowse")}</Link></div>
            </div>
        </section>
        <section id="market-board" className="market-ledger" aria-labelledby="market-heading">
          <header>
            <p>{t("boardSample")}</p>
            <h2 id="market-heading">{t("boardSubtitle")}</h2>
            <span>{t("boardGrade")}</span>
          </header>
          <div className="ledger-quote">
            <p>{t("boardRangeLabel")}</p>
            <strong>₹2,480</strong> <span>{common("perQuintal")}</span>
            <Link href="/prices">{t("ctaPrices")} <ArrowRight size={16} /></Link>
          </div>
          <dl>
            <div><dt>{t("boardFarmerAsk")}</dt><dd>₹2,350</dd></div>
            <div><dt>{t("boardBuyerRange")}</dt><dd>₹2,400–2,520</dd></div>
            <div><dt>{t("boardAvailable")}</dt><dd>18 {common("perQuintal").replace(/^\/\s*/, "")}</dd></div>
            <div><dt>{t("boardMovement")}</dt><dd>{t("boardMovementRange")}</dd></div>
          </dl>
        </section>
      </div>
      <section className="border-b border-border/70 bg-secondary/40 px-4 py-16 sm:px-6 lg:px-8 lg:py-20"><div className="mx-auto max-w-7xl"><div className="grid gap-10 lg:grid-cols-[0.7fr_1.3fr] lg:items-end"><div><h2 className="mt-3 max-w-md font-display text-4xl leading-tight sm:text-5xl">{t("twoSidesHeadline")}</h2></div><p className="max-w-xl text-lg leading-8 text-muted-foreground">{t("twoSidesDesc")}</p></div><div className="people-grid mt-12 grid gap-5 md:grid-cols-2"><div data-reveal className="people-panel people-grower bg-primary p-7 text-primary-foreground sm:p-9"><div className="flex items-center justify-between"><h3 className="font-display text-3xl">{t("forFarmers")}</h3><Wheat className="h-7 w-7 text-accent" /></div><p className="mt-4 text-primary-foreground/75">{t("forFarmersDesc")}</p><ul className="mt-7 space-y-3 text-sm text-primary-foreground/90"><li className="flex gap-3"><Check className="h-5 w-5 shrink-0 text-accent" />{t("farmerPts1")}</li><li className="flex gap-3"><Check className="h-5 w-5 shrink-0 text-accent" />{t("farmerPts2")}</li><li className="flex gap-3"><Check className="h-5 w-5 shrink-0 text-accent" />{t("farmerPts3")}</li></ul><Link href="/register" className="mt-8 inline-flex items-center gap-2 font-semibold text-primary-foreground underline underline-offset-4">{t("startSelling")} <ArrowRight className="h-4 w-4" /></Link></div><div data-reveal className="people-panel people-buyer bg-secondary border border-border/70 p-7 sm:p-9"><div className="flex items-center justify-between"><h3 className="font-display text-3xl">{t("forBuyers")}</h3><TrendingUp className="h-7 w-7 text-accent" /></div><p className="mt-4 text-muted-foreground">{t("forBuyersDesc")}</p><ul className="mt-7 space-y-3 text-sm"><li className="flex gap-3"><Check className="h-5 w-5 shrink-0 text-accent" />{t("buyerPts1")}</li><li className="flex gap-3"><Check className="h-5 w-5 shrink-0 text-accent" />{t("buyerPts2")}</li><li className="flex gap-3"><Check className="h-5 w-5 shrink-0 text-accent" />{t("buyerPts3")}</li></ul><Link href="/register" className="mt-8 inline-flex items-center gap-2 font-semibold text-primary">{t("startBuying")} <ArrowRight className="h-4 w-4" /></Link></div></div></div></section>
      <section className="px-4 py-16 sm:px-6 lg:px-8 lg:py-20"><div className="mx-auto max-w-7xl"><p className="text-sm font-semibold text-primary">{t("howWorksLabel")}</p><div className="mt-8 grid gap-0 border-y border-border/70 md:grid-cols-3"><div data-reveal className="border-b border-border/70 py-7 md:border-b-0 md:border-r md:px-8 md:first:pl-0"><span className="font-display text-4xl text-accent">01</span><h3 className="mt-5 text-lg font-bold">{t("step1Title")}</h3><p className="mt-2 max-w-xs leading-7 text-muted-foreground">{t("step1Desc")}</p></div><div data-reveal className="border-b border-border/70 py-7 md:border-b-0 md:border-r md:px-8"><span className="font-display text-4xl text-accent">02</span><h3 className="mt-5 text-lg font-bold">{t("step2Title")}</h3><p className="mt-2 max-w-xs leading-7 text-muted-foreground">{t("step2Desc")}</p></div><div data-reveal className="border-b border-border/70 py-7 md:border-b-0 md:px-8 md:last:pr-0"><span className="font-display text-4xl text-accent">03</span><h3 className="mt-5 text-lg font-bold">{t("step3Title")}</h3><p className="mt-2 max-w-xs leading-7 text-muted-foreground">{t("step3Desc")}</p></div></div></div></section>
      <section className="bg-primary px-4 py-14 text-primary-foreground sm:px-6 lg:px-8 lg:py-18"><div className="mx-auto flex max-w-7xl flex-col gap-8 md:flex-row md:items-end md:justify-between"><div><h2 className="mt-3 max-w-2xl font-display text-4xl leading-tight sm:text-5xl">{t("ctaHeadline")}</h2></div><div className="flex shrink-0 flex-wrap gap-3"><Link href="/register" className="inline-flex h-11 items-center gap-2 rounded-sm bg-accent px-5 text-sm font-bold text-accent-foreground hover:bg-accent/90">{t("ctaJoin")} <ArrowRight className="h-4 w-4" /></Link><Link href="/prices" className="inline-flex h-11 items-center rounded-sm border border-primary-foreground/30 px-5 text-sm font-semibold hover:bg-primary-foreground/10">{t("ctaPrices")}</Link></div></div></section>
    </div>
    </HarvestMotion>
  );
}