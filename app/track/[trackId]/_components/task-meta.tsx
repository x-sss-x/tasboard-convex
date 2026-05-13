"use client";

import { cn } from "@/lib/utils";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowDown01Icon,
  ArrowUp01Icon,
  CheckmarkCircle02Icon,
  EqualSignIcon,
  Loading03Icon,
} from "@hugeicons/core-free-icons";

export type TaskStatus = "todo" | "in_progress" | "done";
export type TaskPriority = "low" | "medium" | "high";

export const STATUS_OPTIONS: ReadonlyArray<{
  value: TaskStatus;
  label: string;
}> = [
  { value: "todo", label: "Todo" },
  { value: "in_progress", label: "In Progress" },
  { value: "done", label: "Done" },
];

export const PRIORITY_OPTIONS: ReadonlyArray<{
  value: TaskPriority;
  label: string;
}> = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];

export function StatusIcon({
  status,
  className,
}: {
  status: TaskStatus;
  className?: string;
}) {
  if (status === "done") {
    return (
      <HugeiconsIcon
        icon={CheckmarkCircle02Icon}
        strokeWidth={2}
        className={cn("size-4 text-emerald-500", className)}
      />
    );
  }

  if (status === "in_progress") {
    return (
      <span
        className={cn(
          "relative inline-flex size-4 items-center justify-center",
          className,
        )}
      >
        <HugeiconsIcon
          icon={Loading03Icon}
          strokeWidth={2.5}
          className="size-4 text-amber-500"
        />
      </span>
    );
  }

  return (
    <span
      aria-hidden
      className={cn(
        "inline-block size-3.5 rounded-full border-[1.5px] border-muted-foreground/60",
        className,
      )}
    />
  );
}

export function PriorityIcon({
  priority,
  className,
}: {
  priority: TaskPriority;
  className?: string;
}) {
  if (priority === "high") {
    return (
      <span
        className={cn(
          "relative inline-flex size-4 flex-col items-center justify-center leading-none",
          className,
        )}
      >
        <HugeiconsIcon
          icon={ArrowUp01Icon}
          strokeWidth={3}
          className="-mb-1 size-3 text-rose-500"
        />
        <HugeiconsIcon
          icon={ArrowUp01Icon}
          strokeWidth={3}
          className="size-3 text-rose-500"
        />
      </span>
    );
  }

  if (priority === "medium") {
    return (
      <HugeiconsIcon
        icon={ArrowUp01Icon}
        strokeWidth={3}
        className={cn("size-4 text-amber-500", className)}
      />
    );
  }

  return (
    <HugeiconsIcon
      icon={ArrowDown01Icon}
      strokeWidth={3}
      className={cn("size-4 text-sky-400", className)}
    />
  );
}

export function statusLabel(status: TaskStatus) {
  return STATUS_OPTIONS.find((s) => s.value === status)?.label ?? status;
}

export function priorityLabel(priority: TaskPriority) {
  return PRIORITY_OPTIONS.find((p) => p.value === priority)?.label ?? priority;
}

export function formatTaskDate(date: number | null | undefined) {
  if (!date) return null;
  return new Date(date).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

export { EqualSignIcon };
