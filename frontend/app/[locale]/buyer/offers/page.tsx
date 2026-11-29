"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { BuyerRouteGuard } from "@/components/buyer-route-guard";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";
import {
  SentOffer,
  OfferStatus,
  OFFER_STATUS_STYLES,
  formatINR,
} from "@/lib/market-types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Inbox,
  Sprout,
  Scale,
  Tag,
  User,
  MessageSquare,
  ChevronRight,
} from "lucide-react";
import {
  Counter,
  GlowCard,
  MagneticHover,
  RevealItem,
  ScrollReveal,
  Shimmer,
  SmoothTabs,
} from "@/components/motion";

type Filter = "all" | OfferStatus;

const FILTER_TABS: { key: Filter }[] = [
  { key: "all" },
  { key: "pending" },
  { key: "accepted" },
  { key: "rejected" },
];

function BuyerOffersInner() {
  const t = useTranslations("offers.buyer");
  const tOffers = useTranslations("offers");
  const tCommon = useTranslations("common");
  const [offers, setOffers] = useState<SentOffer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>("all");

  const tabLabel = (key: Filter) =>
    key === "all"
      ? tCommon("all")
      : key === "pending"
      ? tOffers("statusPending")
      : key === "accepted"
      ? tOffers("statusAccepted")
      : tOffers("statusRejected");

  const loadOffers = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await apiFetch<SentOffer[]>("/offers/sent");
      setOffers(data);
    } catch (err) {
      const msg = err instanceof Error ? err.message : t("loadFailed");
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  }, [t]);

  useEffect(() => {
    loadOffers();
  }, [loadOffers]);

  const counts = useMemo(() => {
    const c = { all: offers.length, pending: 0, accepted: 0, rejected: 0 };
    for (const o of offers) c[o.status] += 1;
    return c;
  }, [offers]);

  const filtered = useMemo(
    () => (filter === "all" ? offers : offers.filter((o) => o.status === filter)),
    [offers, filter]
  );

  return (
    <div className="space-y-8 pb-8">
      <div className="route-mast flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
          <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>
        <MagneticHover strength={0.16}>
          <Button asChild className="glow-primary">
            <Link href="/lots">
              <Sprout className="mr-2 h-4 w-4" />
              {t("browseMore")}
            </Link>
          </Button>
        </MagneticHover>
      </div>

      <ScrollReveal stagger={0.06} className="grid gap-4 sm:grid-cols-4">
        <RevealItem>
          <GlowCard className="surface-elevated">
            <Card className="border-0 bg-transparent shadow-none">
              <CardHeader className="pb-2">
                <CardDescription className="text-xs font-medium">{t("total")}</CardDescription>
                <CardTitle className="text-3xl">
                  <Counter value={counts.all} duration={0.75} />
                </CardTitle>
              </CardHeader>
            </Card>
          </GlowCard>
        </RevealItem>
        <RevealItem>
          <GlowCard className="surface-elevated" glowColor="hsl(var(--accent) / 0.14)">
            <Card className="border-0 bg-transparent shadow-none">
              <CardHeader className="pb-2">
                <CardDescription className="text-xs font-medium">
                  {tOffers("statusPending")}
                </CardDescription>
                <CardTitle className="text-3xl text-amber-600 dark:text-amber-400">
                  <Counter value={counts.pending} duration={0.75} />
                </CardTitle>
              </CardHeader>
            </Card>
          </GlowCard>
        </RevealItem>
        <RevealItem>
          <GlowCard className="surface-elevated">
            <Card className="border-0 bg-transparent shadow-none">
              <CardHeader className="pb-2">
                <CardDescription className="text-xs font-medium">
                  {tOffers("statusAccepted")}
                </CardDescription>
                <CardTitle className="text-3xl text-primary">
                  <Counter value={counts.accepted} duration={0.75} />
                </CardTitle>
              </CardHeader>
            </Card>
          </GlowCard>
        </RevealItem>
        <RevealItem>
          <GlowCard className="surface-elevated">
            <Card className="border-0 bg-transparent shadow-none">
              <CardHeader className="pb-2">
                <CardDescription className="text-xs font-medium">
                  {tOffers("statusRejected")}
                </CardDescription>
                <CardTitle className="text-3xl text-muted-foreground">
                  <Counter value={counts.rejected} duration={0.75} />
                </CardTitle>
              </CardHeader>
            </Card>
          </GlowCard>
        </RevealItem>
      </ScrollReveal>

      <SmoothTabs
        layoutId="buyer-offers-tabs"
        value={filter}
        onChange={setFilter}
        tabs={FILTER_TABS.map((tab) => ({
          key: tab.key,
          label: tabLabel(tab.key),
          count: counts[tab.key],
        }))}
      />

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Shimmer key={i} className="h-48 w-full rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-muted animate-float">
              <Inbox className="h-7 w-7 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold">
              {filter === "all" ? t("emptyTitle") : t("emptyTitleFiltered")}
            </h3>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              {filter === "all"
                ? t("emptyDesc")
                : t("emptyDescFiltered", { filter })}
            </p>
            <Button asChild className="mt-6">
              <Link href="/lots">
                <Sprout className="mr-2 h-4 w-4" />
                {t("browseLots")}
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <ScrollReveal stagger={0.06} className="grid gap-6 sm:grid-cols-2">
          {filtered.map((offer) => {
            const lot = offer.lot;
            const price = offer.offered_price_per_kg ?? 0;
            const quantity = lot?.quantity_kg;
            const farmerName =
              offer.farmer?.name || lot?.farmer_name || t("farmer");
            const borderCls =
              offer.status === "pending"
                ? "border-l-4 border-l-amber-400"
                : offer.status === "accepted"
                ? "border-l-4 border-l-primary"
                : "border-l-4 border-l-muted";
            return (
              <RevealItem key={offer.id}>
                <GlowCard className={`h-full surface-elevated ${borderCls}`}>
                  <Card className="h-full border-0 bg-transparent shadow-none">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          {lot ? (
                            <Link
                              href={`/lots/${lot.id}`}
                              className="group inline-flex items-center gap-1.5"
                            >
                              <CardTitle className="truncate text-lg group-hover:text-primary transition-colors">
                                {lot.commodity}
                              </CardTitle>
                              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
                            </Link>
                          ) : (
                            <CardTitle className="truncate text-lg">
                              Lot #{offer.lot_id}
                            </CardTitle>
                          )}
                          <CardDescription className="mt-1 inline-flex items-center gap-1 text-sm">
                            <Sprout className="h-3.5 w-3.5 text-primary/80" />
                            {lot?.commodity || t("produce")}
                            {lot?.variety ? ` · ${lot.variety}` : ""}
                          </CardDescription>
                        </div>
                        <Badge
                          variant="secondary"
                          className={`shrink-0 ${OFFER_STATUS_STYLES[offer.status]}`}
                        >
                          {offer.status === "pending"
                            ? tOffers("statusPending")
                            : offer.status === "accepted"
                            ? tOffers("statusAccepted")
                            : offer.status === "rejected"
                            ? tOffers("statusRejected")
                            : offer.status === "paid"
                            ? tOffers("statusPaid")
                            : tOffers("statusDelivered")}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4 pt-0">
                      <div className="flex flex-wrap items-center gap-4 rounded-lg border border-border/50 bg-secondary/35 p-3 text-sm">
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                          <Tag className="h-4 w-4 text-primary" />
                          <span>
                            {t("offered", { price: formatINR(price) })}
                            {tCommon("perKg")}
                          </span>
                        </div>
                        {quantity ? (
                          <div className="flex items-center gap-1.5 text-muted-foreground">
                            <Scale className="h-4 w-4" />
                            <span>
                              <span className="font-medium text-foreground">
                                {quantity}
                              </span>{" "}
                              {tCommon("kg")}
                            </span>
                            <span className="text-muted-foreground">
                              (≈ {formatINR(price * Number(quantity))})
                            </span>
                          </div>
                        ) : null}
                      </div>

                      {offer.message ? (
                        <div className="flex gap-2 rounded-lg border border-border/60 bg-card/50 p-3 text-sm">
                          <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                          <p className="text-muted-foreground">{offer.message}</p>
                        </div>
                      ) : null}

                      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-border/50 pt-3 text-xs">
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                          <User className="h-3.5 w-3.5" />
                          {t("farmer")}{" "}
                          <span className="font-medium text-foreground">
                            {farmerName}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </GlowCard>
              </RevealItem>
            );
          })}
        </ScrollReveal>
      )}
    </div>
  );
}

export default function BuyerOffersPage() {
  return (
    <BuyerRouteGuard>
      <BuyerOffersInner />
    </BuyerRouteGuard>
  );
}
