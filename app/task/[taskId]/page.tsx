"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "convex/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ChevronRight } from "@hugeicons/core-free-icons";

import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

import { EditableTitle } from "./_components/editable-title";
import { EditableDescription } from "./_components/editable-description";
import { SubtaskList } from "./_components/subtask-list";
import { ActivityFeed } from "./_components/activity-feed";
import { PropertiesPanel } from "./_components/properties-panel";

export default function TaskDetailsPage() {
  const { taskId } = useParams<{ taskId: string }>();
  const id = taskId as Id<"tasks">;

  const task = useQuery(api.task.get, { taskId: id });

  if (task === undefined) {
    return (
      <div className="flex min-h-svh flex-1 items-center justify-center text-xs text-muted-foreground">
        Loading…
      </div>
    );
  }

  if (task === null) {
    return (
      <div className="flex min-h-svh flex-1 flex-col items-center justify-center gap-2">
        <p className="text-sm font-medium">Task not found</p>
        <Link
          href="/"
          className="text-xs text-muted-foreground underline hover:text-foreground"
        >
          Back to home
        </Link>
      </div>
    );
  }

  return (
    <div className="flex min-h-svh flex-1 flex-col">
      <TopBar
        projectName={task.project?.name}
        trackName={task.track?.name}
        trackId={task.track?._id}
        taskTitle={task.title}
      />

      <main className="flex-1 px-8 py-6">
        <div className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0 space-y-6">
            <EditableTitle taskId={task._id} initialTitle={task.title} />

            <div>
              <h2 className="mb-2 text-xs font-medium tracking-wide uppercase text-muted-foreground">
                Description
              </h2>
              <EditableDescription
                taskId={task._id}
                initialDescription={task.description ?? ""}
              />
            </div>

            <SubtaskList taskId={task._id} />

            <ActivityFeed taskId={task._id} />
          </div>

          {task.project ? (
            <PropertiesPanel
              task={task}
              projectId={task.project._id}
              labels={task.labels}
            />
          ) : null}
        </div>
      </main>
    </div>
  );
}

function TopBar({
  projectName,
  trackName,
  trackId,
  taskTitle,
}: {
  projectName?: string;
  trackName?: string;
  trackId?: Id<"tracks">;
  taskTitle?: string;
}) {
  return (
    <header className="flex h-12 shrink-0 items-center gap-3 border-b border-border/60 px-4">
      <div className="flex min-w-0 items-center gap-1.5 text-xs">
        <span className="truncate text-muted-foreground">
          {projectName ?? "Project"}
        </span>
        <HugeiconsIcon
          icon={ChevronRight}
          strokeWidth={2}
          className="size-3 text-muted-foreground"
        />
        {trackId ? (
          <Link
            href={`/track/${trackId}`}
            className="truncate text-muted-foreground hover:text-foreground"
          >
            {trackName ?? "Track"}
          </Link>
        ) : (
          <span className="truncate text-muted-foreground">
            {trackName ?? "Track"}
          </span>
        )}
        <HugeiconsIcon
          icon={ChevronRight}
          strokeWidth={2}
          className="size-3 text-muted-foreground"
        />
        <span className="truncate font-medium text-foreground">
          {taskTitle ?? "Task"}
        </span>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <div
          aria-hidden
          className="size-6 rounded-full bg-linear-to-br from-violet-400 to-fuchsia-500"
        />
      </div>
    </header>
  );
}
