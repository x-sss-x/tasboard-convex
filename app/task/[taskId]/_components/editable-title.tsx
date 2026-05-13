"use client";

import { useState } from "react";
import { useMutation } from "convex/react";

import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useDeviceName } from "@/hooks/use-device-name";
import { cn } from "@/lib/utils";

export function EditableTitle({
  taskId,
  initialTitle,
}: {
  taskId: Id<"tasks">;
  initialTitle: string;
}) {
  const updateTask = useMutation(api.task.update);
  const deviceName = useDeviceName();
  const [value, setValue] = useState(initialTitle);
  const [savedTitle, setSavedTitle] = useState(initialTitle);

  if (initialTitle !== savedTitle) {
    setSavedTitle(initialTitle);
    setValue(initialTitle);
  }

  const handleBlur = async () => {
    const next = value.trim();
    if (next.length < 2) {
      setValue(savedTitle);
      return;
    }
    if (next === savedTitle) return;
    try {
      setSavedTitle(next);
      await updateTask({
        taskId,
        deviceName,
        body: { title: next },
      });
    } catch (e) {
      console.log(e);
      setSavedTitle(initialTitle);
      setValue(initialTitle);
    }
  };

  return (
    <input
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onBlur={handleBlur}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          (e.target as HTMLInputElement).blur();
        }
        if (e.key === "Escape") {
          setValue(savedTitle);
          (e.target as HTMLInputElement).blur();
        }
      }}
      aria-label="Task title"
      className={cn(
        "w-full border-none bg-transparent font-heading text-2xl font-semibold text-foreground outline-none",
        "focus-visible:ring-0",
      )}
    />
  );
}
