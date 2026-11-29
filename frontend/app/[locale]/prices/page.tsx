"use client";

import React, { useState, useCallback, useMemo, useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { cn } from "@/lib/utils";
import { apiFetch } from "@/lib/api";
import { formatINR, INDIAN_STATES, DISTRICTS_BY_STATE } from "@/lib/market-types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search,
  TrendingUp,
  TrendingDown,
  Clock,
  IndianRupee,
  BarChart3,
  AlertCircle,
  Loader2,
  CalendarDays,
  ArrowRight,
  Sparkles,
  Volume2,
  Square,
  Languages,
} from "lucide-react";
import {
  Counter,
  FloatingShapes,
  GlowCard,
  MagneticHover,
  Shimmer,
} from "@/components/motion";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface BackendPriceRecord {
  id: number;
  state: string;
  district: string;
  market: string;
  commodity: string;
  variety?: string;
  grade?: string;
  arrival_date: string;
  min_price?: number;
  max_price?: number;
  modal_price?: number;
}

interface PriceRecord {
  date: string;
  modal_price: number;
  min_price?: number;
  max_price?: number;
}

interface ForecastPoint {
  date: string;
  price: number;
}

interface ForecastResponse {
  status: string;
  current_price: number;
  predicted_price_7d: number;
  predicted_price_14d: number;
  recommendation: string;
  reason: string;
  chart_points: ForecastPoint[];
}

/* ------------------------------------------------------------------ */
/*  Shared commodities & quick presets                                 */
/* ------------------------------------------------------------------ */

const COMMODITIES = [
  "Wheat",
  "Rice",
  "Maize",
  "Bajra",
  "Jowar",
  "Barley",
  "Ragi",
  "Onion",
  "Potato",
  "Tomato",
  "Soyabean",
  "Groundnut",
  "Mustard",
  "Cotton",
  "Sugarcane",
  "Chilli",
  "Turmeric",
  "Garlic",
  "Ginger",
  "Arhar (Tur/Red Gram)",
  "Moong (Green Gram)",
  "Urad (Black Gram)",
  "Masoor",
  "Bengal Gram (Gram)(Whole)",
  "Banana",
  "Apple",
  "Mango",
  "Coconut",
  "Lemon",
  "Papaya",
  "Cabbage",
  "Cauliflower",
  "Brinjal",
  "Okra (Ladies Finger)",
  "Capsicum",
];

const POPULAR_MANDIS = [
  { commodity: "Wheat", state: "Punjab", district: "Ludhiana" },
  { commodity: "Onion", state: "Maharashtra", district: "Nashik" },
  { commodity: "Potato", state: "Uttar Pradesh", district: "Agra" },
  { commodity: "Tomato", state: "Maharashtra", district: "Pune" },
];

/* ------------------------------------------------------------------ */
/*  Custom Recharts tooltip                                            */
/* ------------------------------------------------------------------ */

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { value: number; dataKey: string; stroke: string }[];
  label?: string;
}) {
  const t = useTranslations("common");
  if (!active || !payload?.length) return null;
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94, y: 4 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.16 }}
      className="rounded-xl border border-border/80 bg-card/95 px-3.5 py-2.5 shadow-xl ring-1 ring-foreground/5 backdrop-blur-md"
    >
      <p className="mb-1.5 text-xs font-medium text-muted-foreground">{label}</p>
      {payload.map((p) => (
        <div key={p.dataKey} className="flex items-center gap-2 text-sm">
          <span
            className="inline-block h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: p.stroke || "hsl(var(--chart-1))" }}
          />
          <span className="text-xs capitalize text-muted-foreground">
            {p.dataKey === "predicted" ? "Forecast:" : "Actual:"}
          </span>
          <span className="font-semibold tabular-nums text-foreground">
            {formatINR(p.value)}
            {t("perQuintal")}
          </span>
        </div>
      ))}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Loading skeleton                                                   */
/* ------------------------------------------------------------------ */

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <Card className="overflow-hidden border-border/70">
        <CardContent className="p-6 md:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div className="space-y-4 flex-1">
              <div className="flex items-center gap-3">
                <Shimmer className="h-8 w-28 rounded-full" />
                <Shimmer className="h-6 w-32 rounded-full" />
              </div>
              <Shimmer className="h-12 w-56" />
              <Shimmer className="h-5 w-full max-w-md" />
              <Shimmer className="h-5 w-3/4 max-w-sm" />
            </div>
            <div className="flex gap-4">
              <Shimmer className="h-28 w-40 rounded-xl" />
              <Shimmer className="h-28 w-40 rounded-xl" />
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <Shimmer className="h-5 w-48" />
        </CardHeader>
        <CardContent>
          <Shimmer className="h-80 w-full rounded-xl" />
        </CardContent>
      </Card>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Insufficient-data empty state                                      */
/* ------------------------------------------------------------------ */

function InsufficientDataState() {
  return (
    <Card className="border-dashed border-border/80 surface-glass">
      <CardContent className="flex flex-col items-center justify-center py-16 px-6 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent/15 text-accent ring-1 ring-accent/25 animate-float">
          <AlertCircle className="h-8 w-8" />
        </div>
        <h3 className="text-lg font-semibold tracking-tight">
          Insufficient Price Data
        </h3>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground leading-relaxed">
          We don&apos;t have enough historical price records for this commodity in the
          selected region to generate a meaningful forecast. Try selecting a
          different commodity, state, or district.
        </p>
        <div className="mt-6 flex items-center gap-2 rounded-full bg-muted px-4 py-2 text-xs text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5 text-accent" />
          Tip: Major crops in large agricultural states have the best coverage
        </div>
      </CardContent>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/*  Stat block used inside the recommendation card                     */
/* ------------------------------------------------------------------ */

function PredictionBlock({
  label,
  price,
  delta,
  icon: Icon,
  delay = 0,
}: {
  label: string;
  price: number;
  delta: number;
  icon: React.ElementType;
  delay?: number;
}) {
  const isUp = delta >= 0;
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, scale: 0.92, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      className="min-w-[152px] flex-1 sm:flex-initial"
    >
      <GlowCard
        className="px-4 py-3.5 bg-card/85 backdrop-blur-md"
        glowColor={isUp ? "hsl(var(--primary) / 0.16)" : "hsl(var(--destructive) / 0.14)"}
      >
        <div className="flex flex-col items-start gap-1">
          <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <Icon className="h-3.5 w-3.5 text-accent" />
            {label}
          </span>
          <span className="text-2xl font-bold tracking-tight text-foreground">
            <Counter value={price} prefix="₹" duration={1.05} />
          </span>
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums",
              isUp
                ? "bg-primary/10 text-primary"
                : "bg-destructive/10 text-destructive"
            )}
          >
            {isUp ? (
              <TrendingUp className="h-3 w-3" />
            ) : (
              <TrendingDown className="h-3 w-3" />
            )}
            {isUp ? "+" : ""}
            {delta.toFixed(1)}%
          </span>
        </div>
      </GlowCard>
    </motion.div>
  );
}

/* ================================================================== */
/*  MAIN PAGE                                                          */
/* ================================================================== */

export default function PriceDiscoveryPage() {
  const t = useTranslations("common");
  const prefersReduced = useReducedMotion();

  /* ---------- filter state ---------- */
  const [commodity, setCommodity] = useState("");
  const [state, setState] = useState("");
  const [district, setDistrict] = useState("");

  /* ---------- data state ---------- */
  const [prices, setPrices] = useState<PriceRecord[] | null>(null);
  const [marketLabel, setMarketLabel] = useState("");
  const [forecast, setForecast] = useState<ForecastResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(true);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduceMotion(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /* ---------- speech state ---------- */
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [ttsLang, setTtsLang] = useState<string>("hi");
  const speechSessionRef = useRef(0);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("krishimarket_tts_lang");
      if (saved && ["en", "hi", "mr", "bn"].includes(saved)) {
        setTtsLang(saved);
      }
    } catch {}
    return () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const districts = useMemo(
    () => (state ? DISTRICTS_BY_STATE[state] ?? [] : []),
    [state]
  );

  /* ---------- fetch handler ---------- */
  const runSearch = useCallback(
    async (c: string, s: string, d: string) => {
      if (!c || !s || !d) return;

      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      speechSessionRef.current += 1;
      setIsSpeaking(false);

      setLoading(true);
      setError(null);
      setPrices(null);
      setForecast(null);
      setSearched(true);
      try {
        const [rawPriceData, forecastData] = await Promise.all([
          apiFetch<BackendPriceRecord[]>("/prices", {
            params: { commodity: c, state: s, district: d, days: 30 },
          }),
          apiFetch<ForecastResponse>("/forecast", {
            params: { commodity: c, state: s, district: d },
          }),
        ]);
        const priceData: PriceRecord[] = rawPriceData
          .filter((r) => r.arrival_date && r.modal_price != null)
          .map((r) => ({
            date: r.arrival_date,
            modal_price: r.modal_price!,
            min_price: r.min_price,
            max_price: r.max_price,
          }))
          .sort((a, b) => a.date.localeCompare(b.date));
        setPrices(priceData);
        setMarketLabel([c, d, s].join(", "));
        setForecast(forecastData);
      } catch (err) {
        setError(err instanceof Error ? err.message : t("somethingWrong"));
      } finally {
        setLoading(false);
      }
    },
    [t]
  );

  const handleSearch = useCallback(() => {
    runSearch(commodity, state, district);
  }, [commodity, state, district, runSearch]);

  const applyPreset = (preset: (typeof POPULAR_MANDIS)[number]) => {
    setCommodity(preset.commodity);
    setState(preset.state);
    setDistrict(preset.district);
    runSearch(preset.commodity, preset.state, preset.district);
  };

  /* ---------- speech helpers ---------- */
  const stopSpeaking = useCallback(() => {
    speechSessionRef.current += 1;
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const speakWebSpeech = useCallback(
    (textToSpeak: string) => {
      if (typeof window === "undefined" || !window.speechSynthesis) {
        setIsSpeaking(false);
        return;
      }

      const session = ++speechSessionRef.current;
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(textToSpeak);
        const voices = window.speechSynthesis.getVoices();
        const targetLanguage = `${ttsLang}-IN`.toLowerCase();
        const targetVoice =
          voices.find((voice) => voice.lang.toLowerCase() === targetLanguage) ||
          voices.find((voice) =>
            voice.lang.toLowerCase().startsWith(`${ttsLang.toLowerCase()}-`)
          );
        const isIndianLanguage = ttsLang === "hi" || ttsLang === "mr";
        const englishVoice =
          voices.find((voice) => voice.lang.toLowerCase() === "en-in") ||
          voices.find((voice) => voice.lang.toLowerCase().startsWith("en-"));
        const selectedVoice =
          targetVoice || (isIndianLanguage ? englishVoice : targetVoice);

        if (selectedVoice) {
          utterance.voice = selectedVoice;
          utterance.lang = selectedVoice.lang;
        } else {
          utterance.lang = isIndianLanguage ? "en-US" : targetLanguage;
        }

        if (isIndianLanguage && !targetVoice) {
          const languageName = ttsLang === "hi" ? "Hindi" : "Marathi";
          setVoiceNotice(
            `${languageName} voice not available on this browser/device, using English`
          );
        } else {
          setVoiceNotice(null);
        }

        utterance.onend = () => {
          if (speechSessionRef.current === session) setIsSpeaking(false);
        };
        utterance.onerror = () => {
          if (speechSessionRef.current === session) setIsSpeaking(false);
        };
        setIsSpeaking(true);
        console.info("[tts] Web Speech path fired", {
          requestedLanguage: ttsLang,
          selectedVoice: selectedVoice?.lang || "browser default",
          translated: false,
        });
        window.speechSynthesis.speak(utterance);
      } catch {
        setIsSpeaking(false);
      }
    },
    [ttsLang]
  );

  const handleSpeak = useCallback(() => {
    if (!forecast) return;

    if (isSpeaking) {
      stopSpeaking();
      return;
    }

    const action = forecast.recommendation === "sell_now" ? "sell now" : "hold";
    const text = `The current price for ${commodity} is ${forecast.current_price} rupees per quintal. Our recommendation is to ${action} because ${forecast.reason}`;
    speakWebSpeech(text);
  }, [commodity, forecast, isSpeaking, speakWebSpeech, stopSpeaking]);

  const handleLangChange = useCallback(
    (lang: string) => {
      stopSpeaking();
      setVoiceNotice(null);
      setTtsLang(lang);
      try {
        localStorage.setItem("krishimarket_tts_lang", lang);
      } catch {}
    },
    [stopSpeaking]
  );

  /* ---------- chart data: merge actual + predicted ---------- */
  const chartData = useMemo(() => {
    if (!prices && !forecast) return [];

    const actual = (prices ?? []).map((p) => ({
      date: new Date(p.date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
      }),
      fullDate: p.date,
      actual: p.modal_price,
      predicted: undefined as number | undefined,
    }));

    const forecastPts = forecast?.chart_points ?? [];
    const lastActualDate = actual.length
      ? actual[actual.length - 1].fullDate
      : "";

    const predictedOnly = forecastPts.filter(
      (fp) => fp.date > lastActualDate
    );

    if (actual.length > 0 && predictedOnly.length > 0) {
      const bridge = { ...actual[actual.length - 1] };
      bridge.predicted = bridge.actual;
      actual[actual.length - 1] = bridge;
    }

    const predicted = predictedOnly.map((fp) => ({
      date: new Date(fp.date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
      }),
      fullDate: fp.date,
      actual: undefined as number | undefined,
      predicted: fp.price,
    }));

    return [...actual, ...predicted];
  }, [prices, forecast]);

  /* ---------- derived ---------- */
  const isInsufficient = forecast?.status === "insufficient_data";
  const canSearch = commodity && state && district;

  /* ---------- recommendation styles ---------- */
  const recStyles =
    forecast?.recommendation === "sell_now"
      ? {
          gradient:
            "from-emerald-500/14 via-primary/8 to-amber-400/12",
          badge: "bg-primary text-primary-foreground shadow-md",
          label: "SELL NOW",
          icon: <TrendingUp className="h-4 w-4" />,
        }
      : {
          gradient:
            "from-amber-500/16 via-accent/10 to-orange-500/12",
          badge: "bg-accent text-accent-foreground shadow-md",
          label: "HOLD",
          icon: <Clock className="h-4 w-4" />,
        };

  return (
    <div className="space-y-6 pb-12">
      {/* ===== Page header ===== */}
      <div className="route-mast space-y-1.5">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/8 px-3 py-1 text-xs font-medium text-primary mb-2">
          <Sparkles className="h-3.5 w-3.5 text-accent" />
          AI Market Intelligence
        </div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <BarChart3 className="h-6 w-6 text-primary" />
          Mandi prices
        </h1>
        <p className="text-sm text-muted-foreground">
          Compare reported prices with the 7-day and 14-day forecasts.
        </p>
      </div>

      {/* ===== Filter row ===== */}
      <Card className="surface-glass topographic-bg border-border/75">
        <CardContent className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
            {/* Commodity */}
            <div className="flex flex-col gap-1.5 flex-1 min-w-[180px]">
              <Label htmlFor="price-commodity">{t("commodity")}</Label>
              <Select value={commodity} onValueChange={setCommodity}>
                <SelectTrigger id="price-commodity" className="w-full h-10 bg-card/85">
                  <SelectValue placeholder="Select commodity" />
                </SelectTrigger>
                <SelectContent>
                  {COMMODITIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* State */}
            <div className="flex flex-col gap-1.5 flex-1 min-w-[180px]">
              <Label htmlFor="price-state">{t("state")}</Label>
              <Select
                value={state}
                onValueChange={(v) => {
                  setState(v);
                  setDistrict("");
                }}
              >
                <SelectTrigger id="price-state" className="w-full h-10 bg-card/85">
                  <SelectValue placeholder="Select state" />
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

            {/* District */}
            <div className="flex flex-col gap-1.5 flex-1 min-w-[180px]">
              <Label htmlFor="price-district">{t("district")}</Label>
              <Select
                value={district}
                onValueChange={setDistrict}
                disabled={!state}
              >
                <SelectTrigger id="price-district" className="w-full h-10 bg-card/85">
                  <SelectValue
                    placeholder={
                      state ? "Select district" : "Choose a state first"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {districts.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Search */}
            <MagneticHover strength={0.18}>
              <Button
                size="lg"
                disabled={!canSearch || loading}
                onClick={handleSearch}
                className={cn(
                  "h-10 gap-2 px-6 shadow-sm transition-all",
                  canSearch && !loading && "glow-primary ring-2 ring-primary/25"
                )}
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
                {t("search")}
              </Button>
            </MagneticHover>
          </div>

          {/* Quick-pick mandis */}
          <div className="flex flex-wrap items-center gap-2 border-t border-border/50 pt-3 text-xs">
            <span className="text-muted-foreground font-medium">Popular mandis:</span>
            {POPULAR_MANDIS.map((preset) => {
              const active =
                commodity === preset.commodity &&
                state === preset.state &&
                district === preset.district;
              return (
                <button
                  key={`${preset.commodity}-${preset.district}`}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className={cn(
                    "rounded-full border px-3 py-1 transition-all duration-200 hover:-translate-y-0.5",
                    active
                      ? "border-primary bg-primary/12 text-primary font-semibold"
                      : "border-border/70 bg-card/75 text-muted-foreground hover:border-primary/40 hover:text-foreground"
                  )}
                >
                  {preset.commodity} · {preset.district}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* ===== Loading ===== */}
      {loading && <DashboardSkeleton />}

      {/* ===== Error ===== */}
      {error && !loading && (
        <Card className="border-destructive/35 bg-destructive/5">
          <CardContent className="flex items-center gap-3 py-4">
            <AlertCircle className="h-5 w-5 text-destructive shrink-0" />
            <p className="text-sm text-destructive">{error}</p>
          </CardContent>
        </Card>
      )}

      {/* ===== Insufficient data ===== */}
      {!loading && !error && isInsufficient && <InsufficientDataState />}

      {/* ===== Results ===== */}
      <AnimatePresence mode="wait">
        {!loading && !error && forecast && !isInsufficient && (
          <motion.div
            key={marketLabel}
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: -12 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6"
          >
            {/* ---------- AI Recommendation Card ---------- */}
            <Card className="animated-gradient-border relative overflow-hidden border-border/80 surface-elevated">
              <div
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute inset-0 bg-gradient-to-br opacity-85 animate-gradient-shift",
                  recStyles.gradient
                )}
                style={{ backgroundSize: "200% 200%" }}
              />
              <FloatingShapes variant="ambient" />

              <div className="relative z-10">
                <CardContent className="relative p-6 md:p-8">
                  <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
                    {/* Left — badge + current price + reason */}
                    <div className="space-y-4 flex-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <motion.span
                          initial={prefersReduced ? false : { scale: 0.82, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{
                            type: "spring",
                            stiffness: 360,
                            damping: 22,
                          }}
                          className={cn(
                            "inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold tracking-wide",
                            recStyles.badge
                          )}
                        >
                          {recStyles.icon}
                          {recStyles.label}
                        </motion.span>

                        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-card/85 px-3 py-1 text-[11px] font-medium text-foreground backdrop-blur-sm">
                          <Sparkles className="h-3 w-3 text-accent animate-pulse" />
                          AI Recommendation
                        </span>

                        {/* Language picker */}
                        <Select value={ttsLang} onValueChange={handleLangChange}>
                          <SelectTrigger
                            id="tts-lang-picker"
                            className="h-8 w-auto gap-1 rounded-full border bg-card/80 px-2.5 text-xs text-muted-foreground hover:text-foreground backdrop-blur-sm"
                            aria-label="Select audio language"
                          >
                            <Languages className="h-3.5 w-3.5" />
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="en">English</SelectItem>
                            <SelectItem value="hi">हिन्दी</SelectItem>
                            <SelectItem value="mr">मराठी</SelectItem>
                            <SelectItem value="bn">বাংলা</SelectItem>
                          </SelectContent>
                        </Select>

                        {/* Speaker button + animated waveform */}
                        <div className="inline-flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className={cn(
                              "h-8 w-8 rounded-full bg-card/80 text-muted-foreground hover:text-foreground backdrop-blur-sm transition-all",
                              isSpeaking && "border-destructive/50 ring-2 ring-destructive/20"
                            )}
                            onClick={handleSpeak}
                            title={isSpeaking ? "Stop speaking" : "Read aloud"}
                            aria-label={isSpeaking ? "Stop speaking" : "Read aloud"}
                          >
                            {isSpeaking ? (
                              <Square className="h-3.5 w-3.5 fill-current text-destructive" />
                            ) : (
                              <Volume2 className="h-4 w-4" />
                            )}
                          </Button>
                          {isSpeaking && (
                            <span className="inline-flex items-end gap-0.5 h-4" aria-hidden="true">
                              {[0, 0.15, 0.3, 0.1].map((d, i) => (
                                <motion.span
                                  key={i}
                                  className="w-0.5 rounded-full bg-primary"
                                  animate={{ height: ["4px", "14px", "6px", "12px"] }}
                                  transition={{
                                    duration: 0.75,
                                    repeat: Infinity,
                                    delay: d,
                                  }}
                                />
                              ))}
                            </span>
                          )}
                        </div>

                        {voiceNotice && (
                          <span className="text-[11px] text-muted-foreground">
                            {voiceNotice}
                          </span>
                        )}
                      </div>

                      <div className="space-y-1">
                        <h2 className="font-display text-xl sm:text-2xl">{marketLabel}</h2>
                        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                          <IndianRupee className="h-3 w-3" />
                          Current Modal Price
                        </p>
                        <p className="forecast-quote text-4xl sm:text-5xl font-extrabold tracking-tight">
                          <Counter value={forecast.current_price} prefix="₹" duration={1.1} />
                          <span className="ml-1.5 text-base font-normal text-muted-foreground">
                            {t("perQuintal")}
                          </span>
                        </p>
                      </div>

                      <motion.p
                        initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2, duration: 0.45 }}
                        className="max-w-lg text-sm leading-relaxed text-muted-foreground bg-card/55 rounded-lg border border-border/50 px-3.5 py-2.5 backdrop-blur-sm"
                      >
                        {forecast.reason}
                      </motion.p>
                    </div>

                    {/* Right — prediction stat blocks */}
                    <div className="flex gap-3 flex-wrap sm:flex-nowrap">
                      <PredictionBlock
                        label="7-Day Forecast"
                        price={forecast.predicted_price_7d}
                        delta={
                          ((forecast.predicted_price_7d -
                            forecast.current_price) /
                            forecast.current_price) *
                          100
                        }
                        icon={CalendarDays}
                        delay={0.12}
                      />
                      <PredictionBlock
                        label="14-Day Forecast"
                        price={forecast.predicted_price_14d}
                        delta={
                          ((forecast.predicted_price_14d -
                            forecast.current_price) /
                            forecast.current_price) *
                          100
                        }
                        icon={CalendarDays}
                        delay={0.22}
                      />
                    </div>
                  </div>
                </CardContent>
              </div>
            </Card>

            {/* ---------- Dramatic Chart ---------- */}
            <Card className="surface-elevated overflow-hidden border-border/75">
              <CardHeader className="flex-row flex-wrap items-center justify-between gap-3 border-b border-border/50 bg-card/60">
                <CardTitle className="flex items-center gap-2 text-base">
                  <BarChart3 className="h-4 w-4 text-primary" />
                  Price Trend &amp; Forecast
                </CardTitle>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <span className="inline-block h-2.5 w-6 rounded-full bg-[hsl(var(--chart-1))]" />
                    Actual
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span
                      className="inline-block h-2.5 w-6 rounded-full"
                      style={{
                        backgroundImage:
                          "repeating-linear-gradient(90deg, hsl(var(--chart-2)) 0 5px, transparent 5px 9px)",
                      }}
                    />
                    Predicted
                  </span>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="h-80 w-full min-w-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart
                      data={chartData}
                      margin={{ top: 12, right: 24, left: 8, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient
                          id="actualGrad"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="hsl(var(--chart-1))"
                            stopOpacity={0.28}
                          />
                          <stop
                            offset="100%"
                            stopColor="hsl(var(--chart-1))"
                            stopOpacity={0.01}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        className="stroke-border/70"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="date"
                        tick={{ fontSize: 11 }}
                        className="fill-muted-foreground"
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 11 }}
                        className="fill-muted-foreground"
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(v: number) =>
                          `₹${v.toLocaleString("en-IN")}`
                        }
                        label={{
                          value: `₹${t("perQuintal")}`,
                          angle: -90,
                          position: "insideLeft",
                          offset: -4,
                          className: "fill-muted-foreground text-[11px]",
                        }}
                      />
                      <Tooltip
                        content={<ChartTooltip />}
                        cursor={{
                          stroke: "hsl(var(--primary))",
                          strokeDasharray: "4 4",
                          strokeOpacity: 0.45,
                        }}
                      />
                      {/* Actual price area + smooth curve (dramatic 1.4s draw-in) */}
                      <Area
                        type="monotone"
                        isAnimationActive={!reduceMotion}
                        animationDuration={1400}
                        animationEasing="ease-out"
                        dataKey="actual"
                        stroke="hsl(var(--chart-1))"
                        strokeWidth={3}
                        fill="url(#actualGrad)"
                        dot={false}
                        activeDot={{
                          r: 6,
                          stroke: "hsl(var(--chart-1))",
                          strokeWidth: 2.5,
                          fill: "hsl(var(--card))",
                        }}
                        connectNulls={false}
                      />
                      {/* Predicted price dashed trajectory */}
                      <Line
                        type="monotone"
                        animationBegin={950}
                        isAnimationActive={!reduceMotion}
                        animationDuration={1100}
                        animationEasing="ease-out"
                        dataKey="predicted"
                        stroke="hsl(var(--chart-2))"
                        strokeWidth={3}
                        strokeDasharray="7 5"
                        dot={{
                          r: 4.5,
                          stroke: "hsl(var(--chart-2))",
                          strokeWidth: 2.5,
                          fill: "hsl(var(--card))",
                        }}
                        activeDot={{
                          r: 6.5,
                          stroke: "hsl(var(--chart-2))",
                          strokeWidth: 2.5,
                          fill: "hsl(var(--card))",
                        }}
                        connectNulls={false}
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== No search yet ===== */}
      {!loading && !error && !forecast && !searched && (
        <Card className="forecast-start relative overflow-hidden border-border/75 topographic-bg">
          <FloatingShapes variant="ambient" />
          <CardContent className="relative z-10 flex flex-col items-center justify-center py-20 px-6 text-center">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/12 text-primary ring-1 ring-primary/20 animate-float">
              <BarChart3 className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-semibold tracking-tight">
              Choose a market
            </h3>
            <p className="mt-2 max-w-sm text-sm text-muted-foreground leading-relaxed">
              Select a commodity, state, and district above, then click{" "}
              <strong>Search</strong> to view recent mandi prices and get an AI
              price forecast.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs text-muted-foreground">
              <span className="rounded-full border border-border/70 bg-card/80 px-3 py-1">Commodity</span>
              <ArrowRight className="h-3 w-3" />
              <span className="rounded-full border border-border/70 bg-card/80 px-3 py-1">State</span>
              <ArrowRight className="h-3 w-3" />
              <span className="rounded-full border border-border/70 bg-card/80 px-3 py-1">District</span>
              <ArrowRight className="h-3 w-3" />
              <span className="inline-flex items-center gap-1 rounded-full bg-primary/12 text-primary px-3 py-1 font-medium">
                <Sparkles className="h-3 w-3 text-accent" />
                AI Insights
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ===== Searched but no results (non-insufficient) ===== */}
      {!loading && !error && !forecast && searched && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 px-6 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-muted text-muted-foreground animate-float">
              <Search className="h-8 w-8" />
            </div>
            <h3 className="text-lg font-semibold tracking-tight">
              No Results Found
            </h3>
            <p className="mt-2 max-w-sm text-sm text-muted-foreground leading-relaxed">
              We couldn&apos;t find any price data for the selected filters.
              Try adjusting your search.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
