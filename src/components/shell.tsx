import { Link, useRouterState } from "@tanstack/react-router";
import { AudioLines, Guitar, Home, Route } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useProgress, practiceStreak } from "@/lib/progress";

const NAV = [
  { to: "/", label: "Home", icon: Home, exact: true },
  { to: "/path", label: "Path", icon: Route, exact: false },
  { to: "/neck", label: "Neck", icon: Guitar, exact: false },
  { to: "/bench", label: "Bench", icon: AudioLines, exact: false },
] as const;

export function Shell({ children }: { children: ReactNode }) {
  const storedStreak = useProgress((state) => state.streak);
  const lastDay = useProgress((state) => state.lastDay);
  const streak = practiceStreak(storedStreak, lastDay);
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => {
    void useProgress.persist.rehydrate();
  }, []);

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[220px_1fr]">
      <aside className="hidden border-r border-line bg-bg-raised md:flex md:flex-col md:px-4 md:py-6">
        <Link to="/" className="px-2">
          <span className="font-display text-3xl text-fg">Fretline</span>
          <span className="mt-1 block text-sm text-muted">Beginner to advanced</span>
        </Link>
        <nav className="mt-8 flex flex-col gap-1">
          {NAV.map((item) => {
            const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex min-h-11 items-center gap-3 rounded-lg px-3 text-base",
                  active ? "bg-surface text-brass" : "text-muted hover:bg-surface hover:text-fg",
                )}
              >
                <Icon size={18} aria-hidden />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <p className="mt-auto px-3 text-sm text-faint">
          {streak > 0 ? `${streak}-day streak on this device` : "Progress stays on this device"}
        </p>
      </aside>
      <div className="flex min-w-0 flex-col">
        <header className="flex items-center justify-between border-b border-line px-4 py-3 md:hidden">
          <Link to="/" className="font-display text-2xl text-fg">
            Fretline
          </Link>
          <span className="text-sm tabular-nums text-muted">{streak > 0 ? `${streak}d` : "Studio"}</span>
        </header>
        <div className="flex-1 pb-24 md:pb-0">{children}</div>
        <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t border-line bg-bg/95 backdrop-blur md:hidden">
          {NAV.map((item) => {
            const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex min-h-14 flex-col items-center justify-center gap-1 text-xs",
                  active ? "text-brass" : "text-faint",
                )}
              >
                <Icon size={18} aria-hidden />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
