"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  CheckmarkCircle02Icon,
  Plus,
  Trash2,
} from "@hugeicons/core-free-icons";

import { api } from "@/convex/_generated/api";
import { Doc, Id } from "@/convex/_generated/dataModel";
import { useDeviceName } from "@/hooks/use-device-name";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function SubtaskList({ taskId }: { taskId: Id<"tasks"> }) {
  const subtasks = useQuery(api.subtask.listByTask, { taskId });
  const createSubtask = useMutation(api.subtask.create);
  const deviceName = useDeviceName();
  const [newTitle, setNewTitle] = useState("");

  const sorted = subtasks
    ? [...subtasks].sort((a, b) => a.order - b.order)
    : [];
  const total = sorted.length;
  const done = sorted.filter((s) => s.completed).length;

  const addSubtask = async () => {
    const title = newTitle.trim();
    if (!title) return;
    try {
      await createSubtask({ taskId, title, deviceName });
      setNewTitle("");
    } catch (e) {
      console.log(e);
    }
  };

  return (
    <section className="rounded-lg border border-border/60 bg-card/30">
      <header className="flex items-center justify-between px-3 py-2">
        <h2 className="text-xs font-medium tracking-wide uppercase text-muted-foreground">
          Subtasks
        </h2>
        {total > 0 && (
          <span className="text-xs tabular-nums text-muted-foreground">
            {done}/{total}
          </span>
        )}
      </header>
      <div className="divide-y divide-border/40 border-y border-border/40">
        {sorted.map((subtask) => (
          <SubtaskRow key={subtask._id} subtask={subtask} />
        ))}
        {sorted.length === 0 && (
          <p className="px-3 py-3 text-xs text-muted-foreground">
            No subtasks yet.
          </p>
        )}
      </div>
      <form
        className="flex items-center gap-2 px-3 py-2"
        onSubmit={(e) => {
          e.preventDefault();
          addSubtask();
        }}
      >
        <HugeiconsIcon
          icon={Plus}
          strokeWidth={2}
          className="size-3.5 text-muted-foreground"
        />
        <input
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Add subtask…"
          className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
        <Button
          type="submit"
          size="xs"
          variant={newTitle.trim() ? "default" : "ghost"}
          disabled={!newTitle.trim()}
        >
          Add
        </Button>
      </form>
    </section>
  );
}

function SubtaskRow({ subtask }: { subtask: Doc<"subtasks"> }) {
  const toggle = useMutation(api.subtask.toggle);
  const rename = useMutation(api.subtask.rename);
  const remove = useMutation(api.subtask.remove);
  const deviceName = useDeviceName();

  const [title, setTitle] = useState(subtask.title);
  const [savedTitle, setSavedTitle] = useState(subtask.title);

  if (subtask.title !== savedTitle) {
    setSavedTitle(subtask.title);
    setTitle(subtask.title);
  }

  const handleBlur = async () => {
    const next = title.trim();
    if (next.length === 0) {
      setTitle(savedTitle);
      return;
    }
    if (next === savedTitle) return;
    try {
      setSavedTitle(next);
      await rename({ subtaskId: subtask._id, title: next, deviceName });
    } catch (e) {
      console.log(e);
      setSavedTitle(subtask.title);
      setTitle(subtask.title);
    }
  };

  return (
    <div className="group/subtask flex items-center gap-2 px-3 py-2 hover:bg-muted/30">
      <button
        type="button"
        aria-label={
          subtask.completed ? "Mark subtask as todo" : "Mark subtask as done"
        }
        onClick={() =>
          toggle({ subtaskId: subtask._id, deviceName }).catch((e) =>
            console.log(e),
          )
        }
        className="shrink-0"
      >
        {subtask.completed ? (
          <HugeiconsIcon
            icon={CheckmarkCircle02Icon}
            strokeWidth={2}
            className="size-4 text-emerald-500"
          />
        ) : (
          <span className="inline-block size-3.5 rounded-full border-[1.5px] border-muted-foreground/60 transition-colors hover:border-foreground" />
        )}
      </button>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onBlur={handleBlur}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            (e.target as HTMLInputElement).blur();
          }
          if (e.key === "Escape") {
            setTitle(savedTitle);
            (e.target as HTMLInputElement).blur();
          }
        }}
        className={cn(
          "flex-1 bg-transparent text-sm outline-none",
          subtask.completed && "text-muted-foreground line-through",
        )}
      />
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() =>
          remove({ subtaskId: subtask._id, deviceName }).catch((e) =>
            console.log(e),
          )
        }
        aria-label="Delete subtask"
        className="opacity-0 transition-opacity group-hover/subtask:opacity-100"
      >
        <HugeiconsIcon icon={Trash2} />
      </Button>
    </div>
  );
}
