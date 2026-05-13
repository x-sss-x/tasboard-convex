"use client";

import { useMutation } from "convex/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Calendar01Icon, Cancel01Icon } from "@hugeicons/core-free-icons";

import { api } from "@/convex/_generated/api";
import { Doc, Id } from "@/convex/_generated/dataModel";
import { useDeviceName } from "@/hooks/use-device-name";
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
  priorityLabel,
  statusLabel,
} from "@/components/task-meta";

import { LabelsPicker } from "./labels-picker";

export function PropertiesPanel({
  task,
  projectId,
  labels,
}: {
  task: Doc<"tasks">;
  projectId: Id<"projects">;
  labels: Doc<"labels">[];
}) {
  const updateTask = useMutation(api.task.update);
  const deviceName = useDeviceName();

  const setStatus = (status: TaskStatus) =>
    updateTask({ taskId: task._id, deviceName, body: { status } }).catch((e) =>
      console.log(e),
    );
  const setPriority = (priority: TaskPriority) =>
    updateTask({ taskId: task._id, deviceName, body: { priority } }).catch(
      (e) => console.log(e),
    );
  const setDueDate = (value: number | null) =>
    updateTask({
      taskId: task._id,
      deviceName,
      body: { dueDate: value },
    }).catch((e) => console.log(e));

  return (
    <aside className="space-y-5 rounded-lg border border-border/60 bg-card/30 p-4">
      <h2 className="text-xs font-medium tracking-wide uppercase text-muted-foreground">
        Properties
      </h2>

      <PropertyRow label="Status">
        <SelectMenu<TaskStatus>
          value={task.status}
          options={STATUS_OPTIONS}
          renderIcon={(v) => <StatusIcon status={v} />}
          renderLabel={(v) => statusLabel(v)}
          onChange={setStatus}
        />
      </PropertyRow>

      <PropertyRow label="Priority">
        <SelectMenu<TaskPriority>
          value={task.priority}
          options={PRIORITY_OPTIONS}
          renderIcon={(v) => <PriorityIcon priority={v} />}
          renderLabel={(v) => priorityLabel(v)}
          onChange={setPriority}
        />
      </PropertyRow>

      <PropertyRow label="Due date">
        <DueDateInput value={task.dueDate} onChange={setDueDate} />
      </PropertyRow>

      <PropertyRow label="Labels">
        <LabelsPicker
          taskId={task._id}
          projectId={projectId}
          selectedLabels={labels}
        />
      </PropertyRow>
    </aside>
  );
}

function PropertyRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      <div>{children}</div>
    </div>
  );
}

function DueDateInput({
  value,
  onChange,
}: {
  value: number | null;
  onChange: (value: number | null) => void;
}) {
  const dateString = value
    ? new Date(value).toISOString().slice(0, 10)
    : "";

  return (
    <div className="relative flex items-center">
      <HugeiconsIcon
        icon={Calendar01Icon}
        strokeWidth={2}
        className="pointer-events-none absolute left-2 size-3.5 text-muted-foreground"
      />
      <input
        type="date"
        value={dateString}
        onChange={(e) => {
          const v = e.target.value;
          if (!v) {
            onChange(null);
          } else {
            onChange(new Date(v).getTime());
          }
        }}
        className="h-7 w-full rounded-md border border-border bg-input/20 pl-7 pr-7 text-xs outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 dark:bg-input/30"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange(null)}
          aria-label="Clear due date"
          className="absolute right-1.5 inline-flex size-5 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <HugeiconsIcon
            icon={Cancel01Icon}
            strokeWidth={2.5}
            className="size-3"
          />
        </button>
      )}
    </div>
  );
}

function SelectMenu<T extends string>({
  value,
  options,
  renderIcon,
  renderLabel,
  onChange,
}: {
  value: T;
  options: ReadonlyArray<{ value: T; label: string }>;
  renderIcon: (v: T) => React.ReactNode;
  renderLabel: (v: T) => string;
  onChange: (v: T) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            className="h-7 w-full justify-start gap-2"
          >
            {renderIcon(value)}
            <span>{renderLabel(value)}</span>
          </Button>
        }
      />
      <DropdownMenuContent align="start" className="min-w-44">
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
