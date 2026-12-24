"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { m, AnimatePresence, useReducedMotion } from "motion/react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/watermelon/theme-toggler";
import { circleReveal } from "@/lib/circle-reveal";
import { useT } from "@/lib/lang";
import { cn } from "@/lib/utils";

/** Apply a theme with the circle reveal: next-themes sets the class in an effect, too late for the view transition. */
function revealTheme(from: Element | null, theme: string, setTheme: (t: string) => void) {
  const root = document.documentElement;
  const dark = theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  circleReveal(from, () => {
    root.classList.toggle("dark", dark);
    root.classList.toggle("light", !dark);
    root.style.colorScheme = dark ? "dark" : "light";
    setTheme(theme);
  });
}

const useMounted = () =>
  useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

const OPTIONS = [
  { value: "light", label: "Light theme", ja: "ライトテーマ", Icon: Sun },
  { value: "dark", label: "Dark theme", ja: "ダークテーマ", Icon: Moon },
  { value: "system", label: "Match system theme", ja: "システムに合わせる", Icon: Monitor },
] as const;

/** Three-way Light / Dark / System switch (Watermelon theme-toggler). */
export function ThemeSwitch({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();
  const t = useT();

  return (
    <ToggleGroup
      type="single"
      variant="outline"
      size="sm"
      aria-label={t("Colour theme", "カラーテーマ")}
      value={mounted ? (theme ?? "system") : ""}
      onValueChange={(v: string) => v && revealTheme(document.activeElement, v, setTheme)}
      className={cn("bg-card", className)}
    >
      {OPTIONS.map(({ value, label, ja, Icon }) => (
        <ToggleGroupItem key={value} value={value} aria-label={t(label, ja)} title={t(label, ja)} className="max-sm:size-10">
          <Icon strokeWidth={1.75} />
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

/** Compact sun/moon icon swap for the header. */
export function ThemeIconToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useMounted();
  const reduce = useReducedMotion();
  const isDark = mounted && resolvedTheme === "dark";
  const Icon = isDark ? Moon : Sun;
  const t = useT();

  return (
    <button
      type="button"
      onClick={(e) => revealTheme(e.currentTarget, isDark ? "light" : "dark", setTheme)}
      aria-label={isDark ? t("Switch to light theme", "ライトテーマに切り替え") : t("Switch to dark theme", "ダークテーマに切り替え")}
      className={cn(
        "relative grid size-10 place-items-center rounded-full transition-colors duration-200 hover-fine:bg-foreground/8",
        className,
      )}
    >
      <AnimatePresence initial={false} mode="popLayout">
        <m.span
          key={isDark ? "moon" : "sun"}
          initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "rotate(-60deg) scale(0.6)", filter: "blur(4px)" }}
          animate={{ opacity: 1, transform: "rotate(0deg) scale(1)", filter: "blur(0px)" }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, transform: "rotate(60deg) scale(0.6)", filter: "blur(4px)" }}
          transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
          className="grid place-items-center"
        >
          <Icon className="size-[18px]" strokeWidth={1.75} aria-hidden />
        </m.span>
      </AnimatePresence>
    </button>
  );
}
