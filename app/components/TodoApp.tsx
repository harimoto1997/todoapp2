"use client";

import { useState, useEffect, useRef } from "react";

type Todo = {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
};

export default function TodoApp() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "done">("all");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem("todos");
    if (saved) setTodos(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  const addTodo = () => {
    const text = input.trim();
    if (!text) return;
    setTodos((prev) => [
      { id: crypto.randomUUID(), text, completed: false, createdAt: Date.now() },
      ...prev,
    ]);
    setInput("");
    inputRef.current?.focus();
  };

  const toggleTodo = (id: string) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const deleteTodo = (id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  const filtered = todos.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "done") return t.completed;
    return true;
  });

  const activeCount = todos.filter((t) => !t.completed).length;

  return (
    <main className="min-h-screen flex items-start justify-center pt-16 px-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-slate-800">
            ToDo
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {activeCount > 0 ? `残り ${activeCount} 件` : "すべて完了！"}
          </p>
        </div>

        {/* Input */}
        <div className="flex gap-2 mb-6">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.nativeEvent.isComposing && addTodo()}
            placeholder="新しいタスクを入力..."
            className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 placeholder-slate-300 shadow-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
          />
          <button
            onClick={addTodo}
            className="rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-600 active:scale-95"
          >
            追加
          </button>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-1 mb-4 rounded-xl bg-slate-100 p-1">
          {(["all", "active", "done"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`flex-1 rounded-lg py-1.5 text-xs font-medium transition ${
                filter === f
                  ? "bg-white text-slate-700 shadow-sm"
                  : "text-slate-400 hover:text-slate-600"
              }`}
            >
              {f === "all" ? "すべて" : f === "active" ? "未完了" : "完了済み"}
            </button>
          ))}
        </div>

        {/* Todo list */}
        <ul className="space-y-2">
          {filtered.length === 0 && (
            <li className="py-12 text-center text-sm text-slate-300">
              タスクがありません
            </li>
          )}
          {filtered.map((todo) => (
            <li
              key={todo.id}
              className="group flex items-center gap-3 rounded-xl bg-white px-4 py-3 shadow-sm transition hover:shadow-md"
            >
              {/* Checkbox */}
              <button
                onClick={() => toggleTodo(todo.id)}
                aria-label={todo.completed ? "未完了に戻す" : "完了にする"}
                className={`h-5 w-5 shrink-0 rounded-full border-2 transition ${
                  todo.completed
                    ? "border-indigo-400 bg-indigo-400"
                    : "border-slate-300 hover:border-indigo-400"
                } flex items-center justify-center`}
              >
                {todo.completed && (
                  <svg
                    className="h-3 w-3 text-white"
                    viewBox="0 0 12 12"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M2 6l3 3 5-5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>

              {/* Text */}
              <span
                className={`flex-1 text-sm leading-relaxed transition ${
                  todo.completed
                    ? "text-slate-300 line-through"
                    : "text-slate-700"
                }`}
              >
                {todo.text}
              </span>

              {/* Delete button */}
              <button
                onClick={() => deleteTodo(todo.id)}
                aria-label="削除"
                className="shrink-0 opacity-0 group-hover:opacity-100 transition text-slate-300 hover:text-red-400"
              >
                <svg className="h-4 w-4" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M6 2a1 1 0 00-1 1v.5H3.5a.5.5 0 000 1H4v7.5A1.5 1.5 0 005.5 13.5h5A1.5 1.5 0 0012 12V4.5h.5a.5.5 0 000-1H11V3a1 1 0 00-1-1H6zm0 1h4v.5H6V3zm-1.5 2h7V12a.5.5 0 01-.5.5h-5a.5.5 0 01-.5-.5V5zM6.5 7a.5.5 0 01.5.5v3a.5.5 0 01-1 0v-3A.5.5 0 016.5 7zm3 0a.5.5 0 01.5.5v3a.5.5 0 01-1 0v-3a.5.5 0 01.5-.5z"/>
                </svg>
              </button>
            </li>
          ))}
        </ul>

        {/* Footer */}
        {todos.length > 0 && (
          <div className="mt-6 flex justify-end">
            <button
              onClick={() => setTodos((prev) => prev.filter((t) => !t.completed))}
              className="text-xs text-slate-300 hover:text-slate-500 transition"
            >
              完了済みをすべて削除
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
