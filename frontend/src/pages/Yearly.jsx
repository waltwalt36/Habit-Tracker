import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import api from "../api";

export default function Yearly() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/habits/yearly/?year=${year}`)
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, [year]);

  const months = data?.months || [];
  const bestMonth = months.reduce(
    (best, m) => (m.completion_rate > (best?.completion_rate ?? -1) ? m : best),
    null
  );
  const totalCompleted = months.reduce((sum, m) => sum + m.completed, 0);

  // Color intensity for the heat-style month grid.
  const cellStyle = (rate) => {
    const alpha = Math.max(0.08, rate / 100);
    return { backgroundColor: `rgba(79, 70, 229, ${alpha})` };
  };

  return (
    <div>
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-slate-900">Yearly Overview</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setYear(year - 1)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-50"
          >
            ‹
          </button>
          <span className="w-16 text-center text-sm font-semibold text-slate-700">
            {year}
          </span>
          <button
            onClick={() => setYear(year + 1)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-50"
          >
            ›
          </button>
        </div>
      </header>

      {loading ? (
        <p className="text-slate-500">Loading…</p>
      ) : (
        <div className="space-y-6">
          {/* Headline stats */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <p className="text-sm text-slate-500">Goals hit this year</p>
              <p className="mt-1 text-3xl font-bold text-slate-900">
                {totalCompleted}
              </p>
            </div>
            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <p className="text-sm text-slate-500">Best month</p>
              <p className="mt-1 text-3xl font-bold text-slate-900">
                {bestMonth && bestMonth.completion_rate > 0
                  ? bestMonth.label
                  : "—"}
              </p>
            </div>
            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <p className="text-sm text-slate-500">Tracked habits</p>
              <p className="mt-1 text-3xl font-bold text-slate-900">
                {data.habit_count}
              </p>
            </div>
          </div>

          {/* Month grid */}
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h3 className="mb-4 font-semibold text-slate-900">
              Completion by month
            </h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
              {months.map((m) => (
                <div
                  key={m.month}
                  className="rounded-xl p-4 text-center ring-1 ring-slate-100"
                  style={cellStyle(m.completion_rate)}
                >
                  <p className="text-sm font-semibold text-slate-700">{m.label}</p>
                  <p className="mt-1 text-lg font-bold text-slate-900">
                    {m.completion_rate}%
                  </p>
                  <p className="text-xs text-slate-500">{m.completed} goals</p>
                </div>
              ))}
            </div>
          </div>

          {/* Trend area chart */}
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h3 className="mb-4 font-semibold text-slate-900">
              Completion rate trend
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={months}>
                <defs>
                  <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis unit="%" domain={[0, 100]} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => `${v}%`} />
                <Area
                  type="monotone"
                  dataKey="completion_rate"
                  name="Completion rate"
                  stroke="#4f46e5"
                  strokeWidth={2}
                  fill="url(#grad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
