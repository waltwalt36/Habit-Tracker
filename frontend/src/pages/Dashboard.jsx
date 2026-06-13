import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

function ProgressRow({ habit, onLog }) {
  const [value, setValue] = useState(habit.today_value);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setValue(habit.today_value);
  }, [habit.today_value]);

  const pct = habit.daily_target
    ? Math.min(100, Math.round((value / habit.daily_target) * 100))
    : 0;
  const done = habit.daily_target && value >= habit.daily_target;

  const save = async (newValue) => {
    setSaving(true);
    try {
      await onLog(habit.id, newValue);
    } finally {
      setSaving(false);
    }
  };

  const adjust = (delta) => {
    const next = Math.max(0, value + delta);
    setValue(next);
    save(next);
  };

  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span
            className="h-3 w-3 rounded-full"
            style={{ backgroundColor: habit.color }}
          />
          <h3 className="font-semibold text-slate-900">{habit.name}</h3>
          {done && (
            <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
              Done
            </span>
          )}
        </div>
        <span className="text-sm text-slate-500">
          {value} / {habit.daily_target} {habit.unit}
        </span>
      </div>

      <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${pct}%`, backgroundColor: habit.color }}
        />
      </div>

      <div className="mt-4 flex items-center gap-2">
        <button
          onClick={() => adjust(-1)}
          disabled={saving || value === 0}
          className="h-8 w-8 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
        >
          −
        </button>
        <input
          type="number"
          min="0"
          value={value}
          onChange={(e) => setValue(Math.max(0, Number(e.target.value)))}
          onBlur={() => save(value)}
          className="w-20 rounded-lg border border-slate-300 px-2 py-1 text-center text-sm focus:border-indigo-500 focus:outline-none"
        />
        <button
          onClick={() => adjust(1)}
          disabled={saving}
          className="h-8 w-8 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
        >
          +
        </button>
        <span className="ml-auto text-sm font-medium text-slate-400">{pct}%</span>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const { data } = await api.get("/habits/");
    setHabits(data.filter((h) => !h.archived));
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const logValue = async (habitId, value) => {
    await api.post(`/habits/${habitId}/log/`, { value });
    setHabits((prev) =>
      prev.map((h) => (h.id === habitId ? { ...h, today_value: value } : h))
    );
  };

  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const completed = habits.filter(
    (h) => h.daily_target && h.today_value >= h.daily_target
  ).length;

  if (loading) return <p className="text-slate-500">Loading…</p>;

  return (
    <div>
      <header className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Today</h2>
        <p className="text-sm text-slate-500">{today}</p>
      </header>

      {habits.length === 0 ? (
        <div className="rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
          <p className="text-slate-600">No habits yet.</p>
          <Link
            to="/habits"
            className="mt-3 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Add your first habit
          </Link>
        </div>
      ) : (
        <>
          <div className="mb-6 rounded-2xl bg-indigo-600 p-6 text-white">
            <p className="text-sm font-medium text-indigo-100">
              Daily goals completed
            </p>
            <p className="mt-1 text-3xl font-bold">
              {completed} / {habits.length}
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {habits.map((habit) => (
              <ProgressRow key={habit.id} habit={habit} onLog={logValue} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
