"use client";

import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { motion, useReducedMotion } from "framer-motion";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BellOff, CheckCheck } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { AuthenticatedRouteGuard } from "@/components/authenticated-route-guard";
import { ScrollReveal, RevealItem, Shimmer } from "@/components/motion";

interface AppNotification {
  id: number;
  type: string;
  title: string;
  body: string;
  is_read: boolean;
  created_at?: string | null;
}

function NotificationsInner() {
  const t = useTranslations("notif");
  const { isAuthenticated, isLoading } = useAuth();
  const [items, setItems] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const prefersReduced = useReducedMotion();

  const load = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const res = await apiFetch<{ notifications: AppNotification[] }>("/notifications", {
        params: { limit: 100 },
      });
      setItems(res.notifications);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("loadFailed"));
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, t]);

  useEffect(() => {
    load();
  }, [load]);

  const markRead = async (id: number) => {
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
    apiFetch(`/notifications/${id}/read`, { method: "PATCH" }).catch(() => {});
  };

  const markAll = async () => {
    try {
      await apiFetch("/notifications/read-all", { method: "PATCH" });
      setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
      toast.success(t("markedRead"));
    } catch {
      // ignore
    }
  };

  const hasUnread = items.some((n) => !n.is_read);

  return (
    <div className="mx-auto max-w-2xl space-y-6 py-6">
      <div className="route-mast flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
          <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>
        {hasUnread && (
          <Button
            variant="outline"
            size="sm"
            onClick={markAll}
            className="inline-flex items-center gap-1.5 shrink-0 transition-transform hover:-translate-y-0.5"
          >
            <CheckCheck className="h-4 w-4 text-primary" aria-hidden="true" />
            {t("markAll")}
          </Button>
        )}
      </div>

      {isLoading || loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Shimmer key={i} className="h-24 w-full rounded-xl" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-muted animate-float">
              <BellOff className="h-6 w-6 text-muted-foreground" />
            </div>
            <h3 className="font-semibold">{t("emptyTitle")}</h3>
            <p className="max-w-sm text-sm text-muted-foreground">{t("emptyDesc")}</p>
          </CardContent>
        </Card>
      ) : (
        <ScrollReveal stagger={0.05} className="space-y-3">
          {items.map((n) => (
            <RevealItem key={n.id}>
              <motion.button
                type="button"
                data-read={n.is_read}
                onClick={() => markRead(n.id)}
                whileHover={prefersReduced ? undefined : { x: 3 }}
                transition={{ type: "spring", stiffness: 360, damping: 28 }}
                className={cn(
                  "block w-full rounded-xl border p-4 text-left transition-all duration-300",
                  !n.is_read
                    ? "border-primary/35 bg-primary/8 shadow-sm glow-primary hover:bg-primary/12"
                    : "border-border/70 bg-card/85 opacity-85 hover:opacity-100 hover:bg-muted/50"
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <p className={cn("font-medium", !n.is_read && "text-foreground font-semibold")}>
                    {n.title}
                  </p>
                  {!n.is_read && (
                    <span
                      className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-accent animate-pulse"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{n.body}</p>
                {n.created_at && (
                  <p className="mt-2 text-xs text-muted-foreground/70">
                    {new Date(n.created_at).toLocaleString()}
                  </p>
                )}
              </motion.button>
            </RevealItem>
          ))}
        </ScrollReveal>
      )}
    </div>
  );
}

export default function NotificationsPage() {
  return (
    <AuthenticatedRouteGuard>
      <NotificationsInner />
    </AuthenticatedRouteGuard>
  );
}
