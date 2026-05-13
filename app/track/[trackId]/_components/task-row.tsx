"use client";

import Link from "next/link";
import { useMutation } from "convex/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { MoreHorizontal, Trash2 } from "@hugeicons/core-free-icons";

import { api } from "@/convex/_generated/api";
import { Doc } from "@/convex/_generated/dataModel";
import { useDeviceName } from "@/hooks/use-device-name";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  PRIORITY_OPTIONS,
  PriorityIcon,
  STATUS_OPTIONS,
  StatusIcon,
  TaskPriority,
  TaskStatus,
  formatTaskDate,
  priorityLabel,
  statusLabel,
} from "@/components/task-meta";

export type TaskRowItem = Doc<"tasks"> & { labels?: Doc<"labels">[] };

export function TaskRow({
  task,
  taskNumber,
  projectShortCode,
}: {
  task: TaskRowItem;
  taskNumber: number;
  projectShortCode: string;
}) {
  const updateTask = useMutation(api.task.update);
  const removeTask = useMutation(api.task.remove);
  const deviceName = useDeviceName();

  const isDone = task.status === "done";

  return (
    <div className="group/task-row flex h-9 items-center gap-3 border-t border-border/50 px-2 text-xs hover:bg-muted/40">
      <span
        className={cn(
          "w-20 shrink-0 font-mono text-[0.7rem] tracking-wide text-muted-foreground",
          isDone && "line-through",
        )}
      >
        {projectShortCode}-{String(taskNumber).padStart(4, "0")}
      </span>

      <InlineMenu<TaskStatus>
        value={task.status}
        options={STATUS_OPTIONS}
        renderIcon={(v) => <StatusIcon status={v} />}
        renderLabel={(v) => statusLabel(v)}
        onChange={(v) =>
          updateTask({
            taskId: task._id,
            body: { status: v },
            deviceName,
          }).catch((e) => console.log(e))
        }
        ariaLabel="Change status"
      />

      <InlineMenu<TaskPriority>
        value={task.priority}
        options={PRIORITY_OPTIONS}
        renderIcon={(v) => <PriorityIcon priority={v} />}
        renderLabel={(v) => priorityLabel(v)}
        onChange={(v) =>
          updateTask({
            taskId: task._id,
            body: { priority: v },
            deviceName,
          }).catch((e) => console.log(e))
        }
        ariaLabel="Change priority"
      />

      <Link
        href={`/task/${task._id}`}
        className={cn(
          "min-w-0 flex-1 truncate font-medium text-foreground hover:underline",
          isDone && "text-muted-foreground line-through",
        )}
        title={task.title}
      >
        {task.title}
      </Link>

      {task.labels && task.labels.length > 0 && (
        <div className="hidden shrink-0 items-center gap-1 sm:flex">
          {task.labels.slice(0, 3).map((label) => (
            <span
              key={label._id}
              className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-muted/40 px-1.5 py-0.5 text-[0.65rem] text-muted-foreground"
            >
              <span
                aria-hidden
                className="size-1.5 rounded-full"
                style={{ backgroundColor: label.color }}
              />
              {label.name}
            </span>
          ))}
          {task.labels.length > 3 && (
            <span className="text-[0.65rem] text-muted-foreground">
              +{task.labels.length - 3}
            </span>
          )}
        </div>
      )}

      <span
        className={cn(
          "shrink-0 text-muted-foreground",
          isDone && "line-through",
        )}
      >
        {formatTaskDate(task.dueDate) ?? "—"}
      </span>

      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              className="opacity-0 transition-opacity group-hover/task-row:opacity-100 data-popup-open:opacity-100"
              aria-label="Task actions"
            >
              <HugeiconsIcon icon={MoreHorizontal} />
            </Button>
          }
        />
        <DropdownMenuContent align="end" className="min-w-32">
          <DropdownMenuItem
            variant="destructive"
            onClick={() =>
              removeTask({ taskId: task._id }).catch((e) => console.log(e))
            }
            className="gap-2"
          >
            <HugeiconsIcon icon={Trash2} />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

function InlineMenu<T extends string>({
  value,
  options,
  renderIcon,
  renderLabel,
  onChange,
  ariaLabel,
}: {
  value: T;
  options: ReadonlyArray<{ value: T; label: string }>;
  renderIcon: (v: T) => React.ReactNode;
  renderLabel: (v: T) => string;
  onChange: (v: T) => void;
  ariaLabel: string;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            className="shrink-0"
            aria-label={ariaLabel}
            title={renderLabel(value)}
          >
            {renderIcon(value)}
          </Button>
        }
      />
      <DropdownMenuContent align="start" className="min-w-40">
        {options.map((opt) => (
          <DropdownMenuItem
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className="gap-2"
          >
            {renderIcon(opt.value)}
            {opt.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
