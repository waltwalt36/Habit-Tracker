import { useEffect, useState } from "react";
import api from "../api";

const PRESET_COLORS = [
  "#6366f1",
  "#3b82f6",
  "#10b981",
  "#ef4444",
  "#f59e0b",
  "#a855f7",
  "#ec4899",
  "#14b8a6",
];

const emptyForm = {
  name: "",
  description: "",
  daily_target: 1,
  unit: "",
  color: PRESET_COLORS[0],
};

function HabitForm({ initial, onSubmit, onCancel }) {
  const [form, setForm] = useState(initial || emptyForm);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await onSubmit({ ...form, daily_target: Number(form.daily_target) || 1 });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      className="space-y-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Name
          </label>
          <input
            required
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Drink water"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Unit
          </label>
          <input
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            value={form.unit}
            onChange={(e) => setForm({ ...form, unit: e.target.value })}
            placeholder="e.g. glasses, minutes"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Daily target
          </label>
          <input
            type="number"
            min="1"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            value={form.daily_target}
            onChange={(e) => setForm({ ...form, daily_target: e.target.value })}
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Color
          </label>
          <div className="flex flex-wrap gap-2 pt-1">
            {PRESET_COLORS.map((c) => (
              <button
                type="button"
                key={c}
                onClick={() => setForm({ ...form, color: c })}
                className={`h-7 w-7 rounded-full ring-2 ring-offset-2 ${
                  form.color === c ? "ring-slate-400" : "ring-transparent"
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">
          Description
        </label>
        <textarea
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          rows={2}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
      </div>
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {busy ? "Saving…" : "Save habit"}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default function Habits() {
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = async () => {
    const { data } = await api.get("/habits/");
    setHabits(data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const create = async (form) => {
    await api.post("/habits/", form);
    setShowForm(false);
    load();
  };

  const update = async (form) => {
    await api.patch(`/habits/${editing.id}/`, form);
    setEditing(null);
    load();
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this habit and all its logged data?")) return;
    await api.delete(`/habits/${id}/`);
    load();
  };

  const toggleArchive = async (habit) => {
    await api.patch(`/habits/${habit.id}/`, { archived: !habit.archived });
    load();
  };

  if (loading) return <p className="text-slate-500">Loading…</p>;

  return (
    <div>
      <header className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">My Habits</h2>
        {!showForm && !editing && (
          <button
            onClick={() => setShowForm(true)}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            + New habit
          </button>
        )}
      </header>

      {showForm && (
        <div className="mb-6">
          <HabitForm onSubmit={create} onCancel={() => setShowForm(false)} />
        </div>
      )}

      <div className="space-y-3">
        {habits.length === 0 && !showForm && (
          <p className="text-slate-500">No habits yet — create one to get started.</p>
        )}
        {habits.map((habit) =>
          editing && editing.id === habit.id ? (
            <HabitForm
              key={habit.id}
              initial={habit}
              onSubmit={update}
              onCancel={() => setEditing(null)}
            />
          ) : (
            <div
              key={habit.id}
              className={`flex items-center justify-between rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 ${
                habit.archived ? "opacity-60" : ""
              }`}
            >
              <div className="flex items-center gap-3">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: habit.color }}
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-slate-900">{habit.name}</h3>
                    {habit.archived && (
                      <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs text-slate-600">
                        Archived
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-500">
                    Target: {habit.daily_target} {habit.unit}/day
                    {habit.description ? ` · ${habit.description}` : ""}
                  </p>
                </div>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => setEditing(habit)}
                  className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
                >
                  Edit
                </button>
                <button
                  onClick={() => toggleArchive(habit)}
                  className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
                >
                  {habit.archived ? "Restore" : "Archive"}
                </button>
                <button
                  onClick={() => remove(habit.id)}
                  className="rounded-lg px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  Delete
                </button>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}
