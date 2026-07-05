import { useMemo } from "react";
import { format, subDays, isAfter } from "date-fns";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  BarChart, Bar, Cell,
} from "recharts";
import { useApplications } from "../../hooks/useApplications";
import type { Application } from "../../types";

const FUNNEL_STAGES: { key: Application["stage"]; label: string; color: string }[] = [
  { key: "applied", label: "Applied", color: "#5b8def" },
  { key: "oa", label: "OA / Assessment", color: "#a685f2" },
  { key: "interview", label: "Interview", color: "#f0a742" },
  { key: "offer", label: "Offer", color: "#34d399" },
];

function stageReached(app: Application, stage: Application["stage"]): boolean {
  const order: Application["stage"][] = ["wishlist", "applied", "oa", "interview", "offer"];
  const stageIdx = order.indexOf(stage);
  return app.statusHistory.some((h) => order.indexOf(h.stage) >= stageIdx && order.indexOf(h.stage) !== -1);
}

export function Dashboard() {
  const apps = useApplications();

  const stats = useMemo(() => {
    if (!apps) return null;
    const total = apps.length;
    const active = apps.filter((a) => a.stage !== "archived" && a.stage !== "rejected").length;
    const offers = apps.filter((a) => a.stage === "offer").length;
    const interviewing = apps.filter((a) => a.stage === "interview").length;
    return { total, active, offers, interviewing };
  }, [apps]);

  const timeSeries = useMemo(() => {
    if (!apps) return [];
    const days = 30;
    const buckets: { date: string; applications: number; interviews: number; offers: number }[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const day = subDays(new Date(), i);
      const dayLabel = format(day, "MMM d");
      const dayStart = new Date(day.setHours(0, 0, 0, 0));
      const dayEnd = new Date(day.setHours(23, 59, 59, 999));

      let applications = 0;
      let interviews = 0;
      let offers = 0;
      for (const app of apps) {
        for (const h of app.statusHistory) {
          const t = new Date(h.enteredAt);
          if (t >= dayStart && t <= dayEnd) {
            if (h.stage === "applied") applications++;
            if (h.stage === "interview") interviews++;
            if (h.stage === "offer") offers++;
          }
        }
      }
      buckets.push({ date: dayLabel, applications, interviews, offers });
    }
    return buckets;
  }, [apps]);

  const cumulativeSeries = useMemo(() => {
    let running = 0;
    return timeSeries.map((d) => {
      running += d.applications;
      return { date: d.date, total: running };
    });
  }, [timeSeries]);

  const funnel = useMemo(() => {
    if (!apps) return [];
    const consideredApps = apps.filter((a) => a.stage !== "wishlist");
    return FUNNEL_STAGES.map((s) => ({
      name: s.label,
      value: consideredApps.filter((a) => stageReached(a, s.key)).length,
      color: s.color,
    }));
  }, [apps]);

  const tagCounts = useMemo(() => {
    if (!apps) return [];
    const counts = new Map<string, number>();
    for (const a of apps) for (const t of a.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
    return Array.from(counts.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
  }, [apps]);

  const upcomingDeadlines = useMemo(() => {
    if (!apps) return [];
    return apps
      .filter((a) => a.deadline && isAfter(new Date(a.deadline), subDays(new Date(), 1)))
      .sort((a, b) => new Date(a.deadline!).getTime() - new Date(b.deadline!).getTime())
      .slice(0, 6);
  }, [apps]);

  if (!apps || !stats) {
    return (
      <div className="px-6 py-8 space-y-4">
        <div className="h-8 w-52 bg-surface-raised rounded animate-pulse" />
        <div className="grid grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="h-24 bg-surface-raised rounded-xl animate-pulse" />)}
        </div>
      </div>
    );
  }

  if (apps.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center px-6">
        <div className="text-ink-dim text-sm max-w-sm">
          Your analytics will appear here once you start tracking applications. Add your first one to see conversion rates and activity trends.
        </div>
      </div>
    );
  }

  const conversionRate = funnel.length > 0 && funnel[0].value > 0 ? Math.round((funnel[3].value / funnel[0].value) * 100) : 0;

  return (
    <div className="px-6 py-6 space-y-6 overflow-y-auto scrollbar-thin h-full">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total tracked" value={stats.total} accent="text-ink" />
        <StatCard label="Active pipelines" value={stats.active} accent="text-arc" />
        <StatCard label="In interviews" value={stats.interviewing} accent="text-brass" />
        <StatCard label="Offers" value={stats.offers} accent="text-[color:var(--color-signal-green)]" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-surface-raised border border-hairline rounded-xl p-5">
          <div className="flex items-baseline justify-between mb-4">
            <h3 className="font-display font-semibold text-ink text-sm">Applications over time</h3>
            <span className="text-[11px] text-ink-faint font-mono">last 30 days · cumulative</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={cumulativeSeries} margin={{ left: -20, right: 10 }}>
              <defs>
                <linearGradient id="fillTotal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#5b8def" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#5b8def" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#262b36" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#5b6272" }} interval={5} axisLine={{ stroke: "#262b36" }} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "#5b6272" }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip
                contentStyle={{ background: "#171b24", border: "1px solid #262b36", borderRadius: 10, fontSize: 12 }}
                labelStyle={{ color: "#9aa1b0" }}
              />
              <Area type="monotone" dataKey="total" stroke="#5b8def" strokeWidth={2} fill="url(#fillTotal)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-surface-raised border border-hairline rounded-xl p-5">
          <div className="flex items-baseline justify-between mb-4">
            <h3 className="font-display font-semibold text-ink text-sm">Conversion funnel</h3>
            <span className="text-[11px] text-brass font-mono">{conversionRate}% → offer</span>
          </div>
          <div className="space-y-3">
            {funnel.map((f) => {
              const max = funnel[0]?.value || 1;
              const pct = Math.max((f.value / max) * 100, f.value > 0 ? 6 : 0);
              return (
                <div key={f.name}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-ink-dim">{f.name}</span>
                    <span className="font-mono text-ink-faint">{f.value}</span>
                  </div>
                  <div className="h-2 rounded-full bg-surface-hover overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${pct}%`, backgroundColor: f.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-surface-raised border border-hairline rounded-xl p-5">
          <h3 className="font-display font-semibold text-ink text-sm mb-4">Tag breakdown</h3>
          {tagCounts.length === 0 ? (
            <div className="text-xs text-ink-faint py-8 text-center">Add tags to your applications to see this chart.</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={tagCounts} layout="vertical" margin={{ left: 10, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#262b36" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 10, fill: "#5b6272" }} axisLine={false} tickLine={false} allowDecimals={false} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 11, fill: "#9aa1b0" }} axisLine={false} tickLine={false} width={100} />
                <Tooltip contentStyle={{ background: "#171b24", border: "1px solid #262b36", borderRadius: 10, fontSize: 12 }} />
                <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                  {tagCounts.map((entry, i) => (
                    <Cell key={entry.name} fill={["#f0a742", "#5b8def", "#34d399", "#a685f2", "#f26666"][i % 5]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="bg-surface-raised border border-hairline rounded-xl p-5">
          <h3 className="font-display font-semibold text-ink text-sm mb-4">Upcoming deadlines</h3>
          {upcomingDeadlines.length === 0 ? (
            <div className="text-xs text-ink-faint py-8 text-center">Nothing on the horizon.</div>
          ) : (
            <div className="space-y-3">
              {upcomingDeadlines.map((a) => (
                <div key={a.id} className="flex items-center justify-between text-sm">
                  <div className="min-w-0">
                    <div className="text-ink truncate">{a.company}</div>
                    <div className="text-xs text-ink-faint truncate">{a.role}</div>
                  </div>
                  <span className="text-xs font-mono text-brass flex-shrink-0 ml-2">{format(new Date(a.deadline!), "MMM d")}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, accent }: { label: string; value: number; accent: string }) {
  return (
    <div className="bg-surface-raised border border-hairline rounded-xl p-4">
      <div className="text-xs text-ink-faint mb-1">{label}</div>
      <div className={`text-2xl font-display font-semibold ${accent}`}>{value}</div>
    </div>
  );
}
