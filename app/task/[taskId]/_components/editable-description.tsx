"use client";

import { useState } from "react";
import { useMutation } from "convex/react";

import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useDeviceName } from "@/hooks/use-device-name";
import { cn } from "@/lib/utils";

export function EditableDescription({
  taskId,
  initialDescription,
}: {
  taskId: Id<"tasks">;
  initialDescription: string;
}) {
  const updateTask = useMutation(api.task.update);
  const deviceName = useDeviceName();
  const [value, setValue] = useState(initialDescription);
  const [savedDescription, setSavedDescription] = useState(initialDescription);

  if (initialDescription !== savedDescription) {
    setSavedDescription(initialDescription);
    setValue(initialDescription);
  }

  const handleBlur = async () => {
    if (value === savedDescription) return;
    const next = value;
    try {
      setSavedDescription(next);
      await updateTask({
        taskId,
        deviceName,
        body: { description: next },
      });
    } catch (e) {
      console.log(e);
      setSavedDescription(initialDescription);
      setValue(initialDescription);
    }
  };

  return (
    <textarea
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onBlur={handleBlur}
      placeholder="Add a description…"
      rows={4}
      aria-label="Task description"
      className={cn(
        "w-full resize-y rounded-md border border-transparent bg-transparent px-2 py-1.5",
        "text-sm leading-relaxed text-foreground outline-none",
        "placeholder:text-muted-foreground",
        "hover:border-border/60 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30",
      )}
    />
  );
}
