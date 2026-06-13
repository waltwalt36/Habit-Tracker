import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import api from "../api";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export default function Monthly() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1); // 1-12
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/habits/monthly/?year=${year}&month=${month}`)
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, [year, month]);

  const step = (delta) => {
    let m = month + delta;
    let y = year;
    if (m < 1) {
      m = 12;
      y -= 1;
    } else if (m > 12) {
      m = 1;
      y += 1;
    }
    setMonth(m);
    setYear(y);
  };

  const habits = data?.habits || [];
  // Bar chart data: one bar per habit, colored individually.
  const completionData = habits.map((h) => ({
    name: h.name,
    rate: h.completion_rate,
    color: h.color,
  }));

  return (
    <div>
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-slate-900">Monthly Analytics</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={() => step(-1)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-50"
          >
            ‹
          </button>
          <span className="w-40 text-center text-sm font-semibold text-slate-700">
            {MONTH_NAMES[month - 1]} {year}
          </span>
          <button
            onClick={() => step(1)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-50"
          >
            ›
          </button>
        </div>
      </header>

      {loading ? (
        <p className="text-slate-500">Loading…</p>
      ) : habits.length === 0 ? (
        <p className="text-slate-500">No habits to analyze for this month.</p>
      ) : (
        <div className="space-y-6">
          {/* Per-habit summary cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {habits.map((h) => (
              <div
                key={h.id}
                className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: h.color }}
                  />
                  <h3 className="font-semibold text-slate-900">{h.name}</h3>
                </div>
                <p className="mt-3 text-3xl font-bold text-slate-900">
                  {h.completion_rate}%
                </p>
                <p className="text-sm text-slate-500">
                  {h.completed_days} / {data.days_in_month} days hit target
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {h.total_value} {h.unit} total
                </p>
              </div>
            ))}
          </div>

          {/* Completion rate bar chart */}
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h3 className="mb-4 font-semibold text-slate-900">
              Completion rate by habit
            </h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={completionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis unit="%" domain={[0, 100]} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => `${v}%`} />
                <Bar dataKey="rate" radius={[6, 6, 0, 0]}>
                  {completionData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Daily values line chart */}
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h3 className="mb-4 font-semibold text-slate-900">
              Daily logged values
            </h3>
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={data.daily}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                {habits.map((h) => (
                  <Line
                    key={h.id}
                    type="monotone"
                    dataKey={String(h.id)}
                    name={h.name}
                    stroke={h.color}
                    strokeWidth={2}
                    dot={false}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
