"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, DragHandle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Priority = "low" | "moderate" | "high";
type ThemeMode = "light" | "dark";
type ColumnId = "column-1" | "column-2" | "column-3" | "column-4";

interface Subtask {
  id: string;
  text: string;
  completed: boolean;
}

interface Task {
  id: string;
  band: string;
  venue: string;
  date: string;
  priority: Priority;
  columnId: ColumnId;
  subtasks: Subtask[];
}

interface ColumnConfig {
  id: ColumnId;
  title: string;
  accentClass: string;
  surfaceClass: string;
}

const columns: ColumnConfig[] = [
  {
    id: "column-1",
    title: "Column 1",
    accentClass: "text-amber-700",
    surfaceClass: "border-amber-200/70 bg-amber-50/70",
  },
  {
    id: "column-2",
    title: "Column 2",
    accentClass: "text-amber-700",
    surfaceClass: "border-amber-200/70 bg-amber-50/70",
  },
  {
    id: "column-3",
    title: "Column 3",
    accentClass: "text-amber-700",
    surfaceClass: "border-amber-200/70 bg-amber-50/70",
  },
  {
    id: "column-4",
    title: "Column 4",
    accentClass: "text-amber-700",
    surfaceClass: "border-amber-200/70 bg-amber-50/70",
  },
];

const initialTasks: Task[] = [
  {
    id: "task-1",
    band: "Neon Harbor",
    venue: "Harbor Stage",
    date: "2026-08-12",
    priority: "high",
    columnId: "column-1",
    subtasks: [
      { id: "sub-1", text: "Confirm promo flyer", completed: true },
      { id: "sub-2", text: "Load in by 6pm", completed: false },
    ],
  },
  {
    id: "task-2",
    band: "Midnight Echo",
    venue: "The Velvet Room",
    date: "2026-08-15",
    priority: "moderate",
    columnId: "column-2",
    subtasks: [{ id: "sub-3", text: "Check soundcheck slot", completed: false }],
  },
  {
    id: "task-3",
    band: "Sunset Parade",
    venue: "North Loft",
    date: "2026-08-20",
    priority: "low",
    columnId: "column-3",
    subtasks: [{ id: "sub-4", text: "Send rider copy", completed: false }],
  },
  {
    id: "task-4",
    band: "Velvet Static",
    venue: "Cinder Hall",
    date: "2026-08-22",
    priority: "high",
    columnId: "column-4",
    subtasks: [{ id: "sub-5", text: "Secure merch table", completed: true }],
  },
];

const STORAGE_KEY = "kanban-board-state";
const THEME_STORAGE_KEY = "kanban-board-theme";

function createId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

function formatDate(value: string) {
  if (!value) return "No date";
  const parsed = new Date(`${value}T12:00:00`);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

function priorityTone(priority: Priority) {
  switch (priority) {
    case "high":
      return "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-700/70 dark:bg-rose-950/50 dark:text-rose-300";
    case "moderate":
      return "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-700/70 dark:bg-amber-950/50 dark:text-amber-300";
    default:
      return "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-700/70 dark:bg-emerald-950/50 dark:text-emerald-300";
  }
}

function priorityLabel(priority: Priority) {
  switch (priority) {
    case "high":
      return "High";
    case "moderate":
      return "Moderate";
    default:
      return "Low";
  }
}

export function KanbanBoard() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dropTargetColumnId, setDropTargetColumnId] = useState<ColumnId | null>(null);
  const [subtaskDrafts, setSubtaskDrafts] = useState<Record<string, string>>({});
  const [focusedTextFields, setFocusedTextFields] = useState<Record<string, { band: boolean; venue: boolean }>>({});
  const [focusedSubtaskTaskId, setFocusedSubtaskTaskId] = useState<string | null>(null);
  const venueInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const storedTasks = window.localStorage.getItem(STORAGE_KEY);
      if (storedTasks) {
        const parsed = JSON.parse(storedTasks) as Task[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setTasks(parsed);
        }
      }
    } catch {
      // Ignore invalid storage and fall back to defaults.
    }

    const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY) as ThemeMode | null;
    if (storedTheme === "light" || storedTheme === "dark") {
      setTheme(storedTheme);
      return;
    }

    setTheme(window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  const columnTasks = useMemo(
    () =>
      columns.map((column) => ({
        ...column,
        tasks: tasks
          .filter((task) => task.columnId === column.id)
          .sort((a, b) => a.date.localeCompare(b.date)),
      })),
    [tasks],
  );

  function updateTask(taskId: string, updates: Partial<Task>) {
    setTasks((current) => current.map((task) => (task.id === taskId ? { ...task, ...updates } : task)));
  }

  function updateSubtask(taskId: string, subtaskId: string, updates: Partial<Subtask>) {
    setTasks((current) =>
      current.map((task) => {
        if (task.id !== taskId) return task;
        return {
          ...task,
          subtasks: task.subtasks.map((subtask) => (subtask.id === subtaskId ? { ...subtask, ...updates } : subtask)),
        };
      }),
    );
  }

  function addSubtask(taskId: string) {
    const draft = (subtaskDrafts[taskId] ?? "").trim();
    if (!draft) return;

    setTasks((current) =>
      current.map((task) =>
        task.id === taskId
          ? {
              ...task,
              subtasks: [...task.subtasks, { id: createId("subtask"), text: draft, completed: false }],
            }
          : task,
      ),
    );
    setSubtaskDrafts((current) => ({ ...current, [taskId]: "" }));
  }

  function toggleSubtask(taskId: string, subtaskId: string) {
    setTasks((current) =>
      current.map((task) => {
        if (task.id !== taskId) return task;
        return {
          ...task,
          subtasks: task.subtasks.map((subtask) =>
            subtask.id === subtaskId ? { ...subtask, completed: !subtask.completed } : subtask,
          ),
        };
      }),
    );
  }

  function addTask(columnId: ColumnId) {
    const newTask: Task = {
      id: createId("task"),
      band: "",
      venue: "",
      date: "",
      priority: "moderate",
      columnId,
      subtasks: [],
    };
    setTasks((current) => [newTask, ...current]);
  }

  function deleteTask(taskId: string) {
    setTasks((current) => current.filter((task) => task.id !== taskId));
  }

  function moveTask(taskId: string, targetColumnId: ColumnId) {
    setTasks((current) => current.map((task) => (task.id === taskId ? { ...task, columnId: targetColumnId } : task)));
    setDraggedTaskId(null);
  }

  function clearDefaultText(taskId: string, field: "band" | "venue", currentValue: string) {
    const defaultValues = field === "band" ? ["New band", "Band name"] : ["New venue", "Venue"];
    if (defaultValues.includes(currentValue)) {
      if (field === "band") {
        updateTask(taskId, { band: "" });
      } else {
        updateTask(taskId, { venue: "" });
      }
    }
  }

  function handleTextFieldFocus(taskId: string, field: "band" | "venue") {
    setFocusedTextFields((current) => ({
      ...current,
      [taskId]: {
        band: field === "band" ? true : current[taskId]?.band ?? false,
        venue: field === "venue" ? true : current[taskId]?.venue ?? false,
      },
    }));
  }

  function handleTextFieldBlur(taskId: string, field: "band" | "venue") {
    setFocusedTextFields((current) => ({
      ...current,
      [taskId]: {
        band: field === "band" ? false : current[taskId]?.band ?? false,
        venue: field === "venue" ? false : current[taskId]?.venue ?? false,
      },
    }));
  }

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-8 lg:px-8">
        <header className="rounded-3xl border border-amber-200/70 bg-gradient-to-br from-card via-card to-amber-50/70 p-6 shadow-sm backdrop-blur dark:border-amber-800/70 dark:from-card dark:via-card dark:to-amber-950/25">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-primary">Kanban board</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight">Gig planning board</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                Plan shows across four columns, edit band and venue details at any time, manage subtasks, and keep everything saved locally.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button onClick={() => setTheme((value) => (value === "dark" ? "light" : "dark"))}>
                {theme === "dark" ? "☀️ Light" : "🌙 Dark"}
              </Button>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <span className="rounded-full border border-border px-3 py-1">{tasks.length} active tasks</span>
            <span className="rounded-full border border-border px-3 py-1">Stored locally</span>
            <span className="rounded-full border border-border px-3 py-1">Desktop-first layout</span>
          </div>
        </header>

        <div className="grid gap-4 xl:grid-cols-4 lg:grid-cols-2">
          {columnTasks.map((column) => (
            <Card key={column.id} className={cn("border border-amber-200/70 bg-amber-50/70 dark:border-amber-800/70 dark:bg-amber-950/25", column.surfaceClass)}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-base font-semibold text-amber-600 dark:text-amber-400">{column.title}</CardTitle>
                  <Badge variant="secondary" className="h-6 min-w-6 rounded-full border-amber-200 bg-amber-50 px-2.5 text-sm text-amber-700 dark:border-amber-800/70 dark:bg-amber-950/30 dark:text-amber-300">
                    {column.tasks.length}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" size="sm" className="w-full" onClick={() => addTask(column.id)}>
                  + Add task
                </Button>

                <div
                  className={cn(
                    "min-h-[140px] space-y-3 rounded-2xl border border-dashed border-border/70 p-3 transition-all duration-200",
                    dropTargetColumnId === column.id &&
                      "border-amber-500/70 bg-amber-500/10 shadow-[0_0_0_1px_rgba(245,158,11,0.2),0_0_24px_rgba(245,158,11,0.16)]",
                  )}
                  onDragEnter={() => setDropTargetColumnId(column.id)}
                  onDragLeave={() => {
                    if (dropTargetColumnId === column.id) {
                      setDropTargetColumnId(null);
                    }
                  }}
                  onDragOver={(event) => {
                    event.preventDefault();
                    setDropTargetColumnId(column.id);
                  }}
                  onDrop={() => {
                    if (draggedTaskId) {
                      moveTask(draggedTaskId, column.id);
                    }
                    setDropTargetColumnId(null);
                  }}
                >
                  {column.tasks.length === 0 ? (
                    <div className="flex min-h-[120px] items-center justify-center rounded-xl border border-border/60 bg-background/70 px-4 text-center text-sm text-muted-foreground">
                      Drop a task here
                    </div>
                  ) : (
                    column.tasks.map((task) => (
                      <div
                        key={task.id}
                        draggable
                        onDragStart={(event) => {
                          event.dataTransfer.effectAllowed = "move";
                          setDraggedTaskId(task.id);
                          setDropTargetColumnId(null);
                        }}
                        onDragEnd={() => {
                          setDraggedTaskId(null);
                          setDropTargetColumnId(null);
                        }}
                        className="space-y-3 rounded-2xl border border-border/70 bg-card/95 p-3 shadow-[0_12px_30px_rgba(15,23,42,0.06)] dark:shadow-black/20"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex flex-1 items-start gap-2">
                            <DragHandle className="mt-1 h-7 w-7 shrink-0" />
                            <div className="flex-1 space-y-2">
                              <Input
                                value={task.band}
                                onFocus={() => {
                                  clearDefaultText(task.id, "band", task.band);
                                  handleTextFieldFocus(task.id, "band");
                                }}
                                onBlur={() => handleTextFieldBlur(task.id, "band")}
                                onChange={(event) => {
                                  updateTask(task.id, { band: event.target.value });
                                }}
                                onKeyDown={(event) => {
                                  if (event.key === "Enter") {
                                    event.preventDefault();
                                    venueInputRefs.current[task.id]?.focus();
                                  }
                                }}
                                placeholder={task.band || focusedTextFields[task.id]?.band ? "" : "Band name"}
                                className="h-8 border-0 bg-transparent px-0 text-sm font-semibold shadow-none focus-visible:ring-0"
                              />
                              <Input
                                ref={(element) => {
                                  venueInputRefs.current[task.id] = element;
                                }}
                                value={task.venue}
                                onFocus={() => {
                                  clearDefaultText(task.id, "venue", task.venue);
                                  handleTextFieldFocus(task.id, "venue");
                                }}
                                onBlur={() => handleTextFieldBlur(task.id, "venue")}
                                onChange={(event) => updateTask(task.id, { venue: event.target.value })}
                                placeholder={task.venue || focusedTextFields[task.id]?.venue ? "" : "Venue"}
                                className="h-8 border-0 bg-transparent px-0 text-sm text-muted-foreground shadow-none focus-visible:ring-0"
                              />
                            </div>
                          </div>
                          <button
                            type="button"
                            aria-label="Delete task"
                            onClick={() => deleteTask(task.id)}
                            className="rounded-full p-1 text-muted-foreground transition hover:bg-accent hover:text-foreground"
                          >
                            ×
                          </button>
                        </div>

                        <div className="grid gap-2 sm:grid-cols-2">
                          <label className="space-y-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            <span>Date</span>
                            <Input
                              type="date"
                              value={task.date}
                              onChange={(event) => updateTask(task.id, { date: event.target.value })}
                              className="h-9"
                            />
                          </label>
                          <label className="space-y-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            <span>Priority</span>
                            <select
                              value={task.priority}
                              onChange={(event) => updateTask(task.id, { priority: event.target.value as Priority })}
                              className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-sm"
                            >
                              <option value="low">Low</option>
                              <option value="moderate">Moderate</option>
                              <option value="high">High</option>
                            </select>
                          </label>
                        </div>

                        <div className="flex items-center justify-between gap-2 text-sm">
                          <span className="text-muted-foreground">{formatDate(task.date)}</span>
                          <Badge variant="outline" className={cn("border px-3 py-1", priorityTone(task.priority))}>
                            {priorityLabel(task.priority)}
                          </Badge>
                        </div>

                        <div className="rounded-xl border border-border/70 bg-muted/50 p-2">
                          <div className="mb-2 flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            <span>Subtasks</span>
                            <span>{task.subtasks.filter((subtask) => subtask.completed).length}/{task.subtasks.length}</span>
                          </div>

                          <div className="space-y-2">
                            {task.subtasks.map((subtask) => (
                              <label key={subtask.id} className="flex items-center gap-2 rounded-lg bg-background/80 p-2">
                                <Checkbox
                                  checked={subtask.completed}
                                  onChange={() => toggleSubtask(task.id, subtask.id)}
                                />
                                <Input
                                  value={subtask.text}
                                  onChange={(event) => updateSubtask(task.id, subtask.id, { text: event.target.value })}
                                  className={cn(
                                    "h-8 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0",
                                    subtask.completed && "text-muted-foreground line-through",
                                  )}
                                />
                              </label>
                            ))}
                          </div>

                          <div className="mt-3 flex gap-2">
                            <Input
                              value={subtaskDrafts[task.id] ?? ""}
                              onFocus={() => setFocusedSubtaskTaskId(task.id)}
                              onBlur={() => setFocusedSubtaskTaskId((current) => (current === task.id ? null : current))}
                              onChange={(event) => setSubtaskDrafts((current) => ({ ...current, [task.id]: event.target.value }))}
                              onKeyDown={(event) => {
                                if (event.key === "Enter") {
                                  event.preventDefault();
                                  addSubtask(task.id);
                                }
                              }}
                              placeholder={focusedSubtaskTaskId === task.id || (subtaskDrafts[task.id] ?? "") !== "" ? "" : "Add subtask"}
                              className="h-9"
                            />
                            <Button
                              size="sm"
                              onClick={() => addSubtask(task.id)}
                              className="bg-amber-600 text-black hover:bg-amber-500 dark:bg-amber-500 dark:hover:bg-amber-400 dark:text-black"
                            >
                              Add
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
