"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod/v4";
import { useMutation } from "convex/react";

import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { HugeiconsIcon } from "@hugeicons/react";
import { Plus } from "@hugeicons/core-free-icons";

import {
  PRIORITY_OPTIONS,
  PriorityIcon,
  STATUS_OPTIONS,
  StatusIcon,
  TaskPriority,
  TaskStatus,
  priorityLabel,
  statusLabel,
} from "./task-meta";

const newTaskSchema = z.object({
  title: z.string().min(2, "Minimum 2 characters required"),
  description: z.string().optional(),
  status: z.enum(["todo", "in_progress", "done"]),
  priority: z.enum(["low", "medium", "high"]),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

type NewTaskValues = z.infer<typeof newTaskSchema>;

function toTimestamp(value: string | undefined): number | null {
  if (!value) return null;
  const time = new Date(value).getTime();
  return Number.isFinite(time) ? time : null;
}

export function NewTaskDialog({ trackId }: { trackId: Id<"tracks"> }) {
  const [open, setOpen] = useState(false);
  const createTask = useMutation(api.task.create);

  const form = useForm<NewTaskValues>({
    resolver: zodResolver(newTaskSchema),
    defaultValues: {
      title: "",
      description: "",
      status: "todo",
      priority: "medium",
      startDate: "",
      endDate: "",
    },
  });

  const onSubmit = async (data: NewTaskValues) => {
    try {
      await createTask({
        trackId,
        title: data.title,
        description: data.description || undefined,
        status: data.status,
        priority: data.priority,
        startDate: toTimestamp(data.startDate),
        endDate: toTimestamp(data.endDate),
      });
      form.reset();
      setOpen(false);
    } catch (e) {
      console.log(e);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button>
            <HugeiconsIcon icon={Plus} />
            New Task
          </Button>
        }
      />
      <DialogContent className="sm:max-w-md">
        <form
          id={`new-task-form-${trackId}`}
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <DialogHeader>
            <DialogTitle>New Task</DialogTitle>
            <DialogDescription>
              Create a new task in this track.
            </DialogDescription>
          </DialogHeader>
          <FieldGroup className="mt-4">
            <Controller
              control={form.control}
              name="title"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <Input placeholder="Task title" {...field} />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="description"
              render={({ field }) => (
                <Field>
                  <Input placeholder="Description (optional)" {...field} />
                </Field>
              )}
            />

            <div className="flex flex-wrap gap-2">
              <Controller
                control={form.control}
                name="status"
                render={({ field }) => (
                  <SelectMenu<TaskStatus>
                    value={field.value}
                    onChange={field.onChange}
                    options={STATUS_OPTIONS}
                    renderIcon={(v) => <StatusIcon status={v} />}
                    renderLabel={(v) => statusLabel(v)}
                  />
                )}
              />
              <Controller
                control={form.control}
                name="priority"
                render={({ field }) => (
                  <SelectMenu<TaskPriority>
                    value={field.value}
                    onChange={field.onChange}
                    options={PRIORITY_OPTIONS}
                    renderIcon={(v) => <PriorityIcon priority={v} />}
                    renderLabel={(v) => priorityLabel(v)}
                  />
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Controller
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <Field>
                    <FieldLabel className="text-xs text-muted-foreground">
                      Start date
                    </FieldLabel>
                    <Input type="date" {...field} />
                  </Field>
                )}
              />
              <Controller
                control={form.control}
                name="endDate"
                render={({ field }) => (
                  <Field>
                    <FieldLabel className="text-xs text-muted-foreground">
                      End date
                    </FieldLabel>
                    <Input type="date" {...field} />
                  </Field>
                )}
              />
            </div>
          </FieldGroup>
          <Field className="mt-4">
            <DialogFooter>
              <DialogClose render={<Button variant="outline">Cancel</Button>} />
              <Button
                type="submit"
                form={`new-task-form-${trackId}`}
                disabled={form.formState.isSubmitting}
              >
                {form.formState.isSubmitting ? "Creating..." : "Create Task"}
              </Button>
            </DialogFooter>
          </Field>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function SelectMenu<T extends string>({
  value,
  onChange,
  options,
  renderIcon,
  renderLabel,
}: {
  value: T;
  onChange: (v: T) => void;
  options: ReadonlyArray<{ value: T; label: string }>;
  renderIcon: (v: T) => React.ReactNode;
  renderLabel: (v: T) => string;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="outline" size="sm" className="gap-1.5">
            {renderIcon(value)}
            <span>{renderLabel(value)}</span>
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
