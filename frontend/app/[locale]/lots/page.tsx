"use client";

import { LotCover } from "@/components/lot-cover";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";
import {
  Lot,
  LOT_STATUS_STYLES,
  QualityGrade,
  LotStatus,
  gradeBadgeClass,
  INDIAN_STATES,
  DISTRICTS_BY_STATE,
} from "@/lib/market-types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Sprout,
  MapPin,
  Scale,
  Tag,
  User,
  Search,
  RotateCcw,
  ArrowRight,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  Counter,
  FloatingShapes,
  GlowCard,
  MagneticHover,
  RevealItem,
  RevealSlide,
  ScrollReveal,
  Shimmer,
} from "@/components/motion";

interface LotFilters {
  commodity: string;
  state: string;
  district: string;
  quality_grade: "" | QualityGrade;
  status: "" | LotStatus;
}

const EMPTY_FILTERS: LotFilters = {
  commodity: "",
  state: "",
  district: "",
  quality_grade: "",
  status: "available",
};

function LotsGridSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, idx) => (
        <Card key={idx} className="overflow-hidden border-border/60 pt-0">
          <Shimmer className="h-28 w-full rounded-none" />
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-2 flex-1">
                <Shimmer className="h-5 w-3/4" />
                <Shimmer className="h-3.5 w-1/2" />
              </div>
              <Shimmer className="h-5 w-16 rounded-full" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3 pt-0">
            <div className="flex items-center gap-4">
              <Shimmer className="h-4 w-20" />
              <Shimmer className="h-4 w-24" />
            </div>
            <div className="flex items-center justify-between">
              <Shimmer className="h-5 w-16 rounded-full" />
              <Shimmer className="h-4 w-28" />
            </div>
            <div className="flex items-center justify-between border-t border-border/50 pt-3">
              <Shimmer className="h-3.5 w-24" />
              <Shimmer className="h-3.5 w-16" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function BrowseLotsPage() {
  const t = useTranslations("lots.browse");
  const tLots = useTranslations("lots");
  const tCommon = useTranslations("common");
  const tFarmerLots = useTranslations("farmerLots");
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [lots, setLots] = useState<Lot[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState<LotFilters>(EMPTY_FILTERS);
  const [applied, setApplied] = useState<LotFilters>(EMPTY_FILTERS);

  const loadLots = useCallback(
    async (f: LotFilters) => {
      setIsLoading(true);
      try {
        const params: Record<string, string> = {};
        if (f.commodity.trim()) params.commodity = f.commodity.trim();
        if (f.state) params.state = f.state;
        if (f.district) params.district = f.district;
        if (f.quality_grade) params.quality_grade = f.quality_grade;
        if (f.status) params.status = f.status;
        const data = await apiFetch<Lot[]>("/lots", { params });
        setLots(data);
      } catch (err) {
        const msg = err instanceof Error ? err.message : t("loadFailed");
        toast.error(msg);
      } finally {
        setIsLoading(false);
      }
    },
    [t]
  );

  useEffect(() => {
    loadLots(applied);
  }, [applied, loadLots]);

  const availableDistricts = useMemo(() => {
    const list = filters.state ? DISTRICTS_BY_STATE[filters.state] ?? [] : [];
    return list;
  }, [filters.state]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (applied.commodity.trim()) count++;
    if (applied.state) count++;
    if (applied.district) count++;
    if (applied.quality_grade) count++;
    if (applied.status && applied.status !== "available") count++;
    return count;
  }, [applied]);

  const onApply = () => {
    setApplied({
      ...filters,
      district: filters.state === applied.state ? filters.district : "",
    });
  };

  const onReset = () => {
    setFilters(EMPTY_FILTERS);
    setApplied(EMPTY_FILTERS);
  };

  return (
    <div className="space-y-6 pb-8">
      {/* CTA banner for visitors */}
      {!authLoading && !isAuthenticated && (
        <RevealSlide direction="down">
          <section className="animated-gradient-border relative overflow-hidden rounded-2xl bg-card/85 p-5 sm:p-7 surface-elevated">
            <FloatingShapes variant="ambient" />
            <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1.5 min-w-0">
                <h2 className="text-lg font-bold tracking-tight sm:text-xl">
                  {t("ctaTitle")}
                </h2>
                <p className="max-w-lg text-sm text-muted-foreground">
                  {t("ctaDesc")}
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                    {t("verifiedFarmers")}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Tag className="h-3.5 w-3.5 text-accent" />
                    {t("fairPrices")}
                  </span>
                </div>
              </div>
              <MagneticHover>
                <Button asChild size="default" className="shrink-0 glow-primary">
                  <Link href="/register">
                    {t("getStarted")}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </MagneticHover>
            </div>
          </section>
        </RevealSlide>
      )}

      {/* Page heading */}
      <div className="route-mast flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>
        {!isLoading && (
          <div className="inline-flex items-center gap-2 self-start rounded-full border border-border/70 bg-card/80 px-3.5 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>{t("found", { count: lots.length })}</span>
          </div>
        )}
      </div>

      {/* Filter card */}
      <Card className="surface-glass topographic-bg border-border/75">
        <CardContent className="pt-5">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            <div className="space-y-1.5 lg:col-span-1">
              <Label htmlFor="flt-commodity">{t("commodity")}</Label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="flt-commodity"
                  placeholder={t("commodityPlaceholder")}
                  className="pl-9 bg-card/85"
                  value={filters.commodity}
                  onChange={(e) =>
                    setFilters({ ...filters, commodity: e.target.value })
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") onApply();
                  }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="flt-state">{tCommon("state")}</Label>
              <Select
                value={filters.state || ""}
                onValueChange={(v) =>
                  setFilters({
                    ...filters,
                    state: v,
                    district: "",
                  })
                }
              >
                <SelectTrigger id="flt-state" className="bg-card/85">
                  <SelectValue placeholder={t("allStates")} />
                </SelectTrigger>
                <SelectContent>
                  {INDIAN_STATES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="flt-district">{tCommon("district")}</Label>
              <Select
                value={filters.district || ""}
                onValueChange={(v) =>
                  setFilters({ ...filters, district: v })
                }
                disabled={!filters.state}
              >
                <SelectTrigger id="flt-district" className="bg-card/85">
                  <SelectValue
                    placeholder={
                      filters.state
                        ? t("chooseDistrict")
                        : t("chooseStateFirst")
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {availableDistricts.length === 0 ? (
                    <SelectItem value="__none" disabled>
                      {t("noDistricts")}
                    </SelectItem>
                  ) : (
                    availableDistricts.map((d) => (
                      <SelectItem key={d} value={d}>
                        {d}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="flt-grade">{tFarmerLots("qualityGrade")}</Label>
              <Select
                value={filters.quality_grade || ""}
                onValueChange={(v) =>
                  setFilters({
                    ...filters,
                    quality_grade: (v as QualityGrade) || "",
                  })
                }
              >
                <SelectTrigger id="flt-grade" className="bg-card/85">
                  <SelectValue placeholder={t("anyGrade")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="A">{tLots("gradeA")}</SelectItem>
                  <SelectItem value="B">{tLots("gradeB")}</SelectItem>
                  <SelectItem value="C">{tLots("gradeC")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="flt-status">{tCommon("status")}</Label>
              <Select
                value={filters.status || ""}
                onValueChange={(v) =>
                  setFilters({
                    ...filters,
                    status: (v as LotStatus) || "",
                  })
                }
              >
                <SelectTrigger id="flt-status" className="bg-card/85">
                  <SelectValue placeholder={t("anyStatus")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="available">{tLots("statusAvailable")}</SelectItem>
                  <SelectItem value="reserved">{tLots("statusReserved")}</SelectItem>
                  <SelectItem value="sold">{tLots("statusSold")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button onClick={onApply} className="shadow-sm">
              <Search className="h-4 w-4" />
              {t("applyFilters")}
              {activeFilterCount > 0 && (
                <span className="ml-1 rounded-full bg-primary-foreground/20 px-1.5 py-0.5 text-[11px] font-semibold">
                  {activeFilterCount}
                </span>
              )}
            </Button>
            <Button variant="outline" onClick={onReset}>
              <RotateCcw className="h-4 w-4" />
              {t("reset")}
            </Button>
            <span className="ml-auto text-sm text-muted-foreground">
              {!isLoading && t("found", { count: lots.length })}
              {applied.state ? (
                <span className="ml-1">
                  · {applied.state}
                  {applied.district ? ` / ${applied.district}` : ""}
                </span>
              ) : null}
              {applied.commodity ? (
                <span className="ml-1">· &ldquo;{applied.commodity}&rdquo;</span>
              ) : null}
              {applied.quality_grade ? (
                <span className="ml-1">
                  · {tLots("grade", { grade: applied.quality_grade })}
                </span>
              ) : null}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      {isLoading ? (
        <LotsGridSkeleton />
      ) : lots.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary animate-float">
              <Sprout className="h-7 w-7" />
            </div>
            <h3 className="text-base font-semibold">{t("emptyTitle")}</h3>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              {t("emptyDesc")}
            </p>
            <Button variant="outline" onClick={onReset} className="mt-6" size="sm">
              <RotateCcw className="h-4 w-4" />
              {t("resetFilters")}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <ScrollReveal
          stagger={0.06}
          className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {lots.map((lot) => {
            const farmerName = lot.farmer_name || t("unknownFarmer");
            const location = [lot.district, lot.state]
              .filter(Boolean)
              .join(", ");
            const isGradeA = lot.quality_grade === "A";

            return (
              <RevealItem key={lot.id}>
                <Link href={`/lots/${lot.id}`} className="group block h-full min-w-0">
                  <GlowCard
                    className="h-full surface-elevated"
                    glowColor={
                      isGradeA
                        ? "hsl(var(--primary) / 0.14)"
                        : "hsl(var(--accent) / 0.12)"
                    }
                  >
                    <Card className="h-full border-0 bg-transparent shadow-none pt-0">
                      <LotCover lot={lot} />
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between gap-3 min-w-0">
                          <div className="min-w-0 flex-1">
                            <CardTitle className="truncate text-base group-hover:text-primary transition-colors">
                              {lot.commodity}
                            </CardTitle>
                            <CardDescription className="mt-0.5 inline-flex items-center gap-1 text-xs truncate max-w-full">
                              <Sprout className="h-3 w-3 shrink-0 text-primary/80" />
                              <span className="truncate">
                                {lot.commodity}
                                {lot.variety ? (
                                  <span className="text-muted-foreground/75">
                                    {" "}
                                    · {lot.variety}
                                  </span>
                                ) : null}
                              </span>
                            </CardDescription>
                          </div>
                          <Badge
                            variant="secondary"
                            className={`shrink-0 ${LOT_STATUS_STYLES[lot.status]}`}
                          >
                            {lot.status === "available"
                              ? tLots("statusAvailable")
                              : lot.status === "reserved"
                              ? tLots("statusReserved")
                              : tLots("statusSold")}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3 pt-0">
                        {/* Qty + Price */}
                        <div className="flex items-center justify-between gap-3 rounded-lg border border-border/50 bg-secondary/30 px-3 py-2 text-sm">
                          <div className="flex items-center gap-1.5 text-muted-foreground">
                            <Scale className="h-3.5 w-3.5 shrink-0" />
                            <span>
                              <span className="font-semibold text-foreground">
                                <Counter value={Number(lot.quantity_kg)} duration={0.75} />
                              </span>{" "}
                              {tCommon("kg")}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <Tag className="h-3.5 w-3.5 shrink-0 text-primary" />
                            <span>
                              <span className="font-bold text-primary">
                                <Counter
                                  value={Number(lot.asking_price_per_kg)}
                                  prefix="₹"
                                  duration={0.85}
                                />
                              </span>
                              <span className="ml-0.5 text-xs">
                                {tCommon("perKg")}
                              </span>
                            </span>
                          </div>
                        </div>

                        {/* Grade + Location */}
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <Badge
                            variant="outline"
                            className={`${gradeBadgeClass(lot.quality_grade)} shrink-0 gap-1`}
                          >
                            {isGradeA && (
                              <Sparkles className="h-2.5 w-2.5 text-emerald-600" />
                            )}
                            {tLots("grade", { grade: lot.quality_grade })}
                          </Badge>
                          {location ? (
                            <span className="inline-flex items-center gap-1 text-muted-foreground min-w-0">
                              <MapPin className="h-3 w-3 shrink-0" />
                              <span className="truncate">{location}</span>
                            </span>
                          ) : null}
                        </div>

                        {/* Farmer + View link */}
                        <div className="flex items-center justify-between border-t border-border/50 pt-3 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1.5 min-w-0">
                            <User className="h-3 w-3 shrink-0" />
                            <span className="truncate">{farmerName}</span>
                          </span>
                          <span className="inline-flex shrink-0 items-center gap-1 font-medium text-primary">
                            {t("viewLot")}
                            <ArrowRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-1" />
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </GlowCard>
                </Link>
              </RevealItem>
            );
          })}
        </ScrollReveal>
      )}
    </div>
  );
}
