"use client";

import { useMemo } from "react";
import { useQuery } from "convex/react";
import { useParams } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { BellDotIcon, ChevronRight } from "@hugeicons/core-free-icons";

import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

import { NewTaskDialog } from "./_components/new-task-dialog";
import { TaskRow, TaskRowItem } from "./_components/task-row";

export default function TrackPage() {
  const { trackId } = useParams<{ trackId: string }>();
  const id = trackId as Id<"tracks">;

  const track = useQuery(api.track.get, { trackId: id });
  const tasks = useQuery(api.task.getAllByTrack, { trackId: id });

  const projectShortCode = useMemo(() => {
    const name = track?.project?.name;
    if (!name) return "TSK";
    return (
      name
        .replace(/[^A-Za-z]/g, "")
        .slice(0, 3)
        .toUpperCase() || "TSK"
    );
  }, [track?.project?.name]);

  const sortedTasks = useMemo(() => {
    if (!tasks) return [] as TaskRowItem[];
    return [...tasks].sort((a, b) => a._creationTime - b._creationTime);
  }, [tasks]);

  const taskCount = tasks?.length ?? 0;
  const doneCount = useMemo(
    () => sortedTasks.filter((t) => t.status === "done").length,
    [sortedTasks],
  );

  return (
    <div className="flex min-h-svh flex-1 flex-col">
      <TopBar projectName={track?.project?.name} trackName={track?.name} />

      <main className="flex-1 px-8 py-6">
        <div className="mx-auto w-full max-w-5xl">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="font-heading text-2xl font-semibold">
                {track?.name ?? "Loading…"}
              </h1>
              <div className="mt-1.5 flex items-center gap-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-emerald-500" />
                  Active
                </span>
                <span aria-hidden>•</span>
                <span>
                  {taskCount} {taskCount === 1 ? "Task" : "Tasks"}
                </span>
                <span aria-hidden>•</span>
                <span>{doneCount} Completed</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <NewTaskDialog trackId={id} />
            </div>
          </div>

          <div className="mt-8">
            <p className="text-[0.65rem] font-medium font-mono tracking-[0.18em] text-muted-foreground uppercase">
              Backlog
            </p>

            {tasks && tasks.length === 0 ? (
              <EmptyState trackId={id} />
            ) : (
              <div className="mt-2 border-b border-border/50">
                {sortedTasks.map((task, index) => (
                  <TaskRow
                    key={task._id}
                    task={task}
                    taskNumber={index + 1}
                    projectShortCode={projectShortCode}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function TopBar({
  projectName,
  trackName,
}: {
  projectName?: string;
  trackName?: string;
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
        <span className="truncate font-medium text-foreground">
          {trackName ?? "Track"}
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

function EmptyState({ trackId }: { trackId: Id<"tracks"> }) {
  return (
    <div className="mt-6 flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border/60 px-6 py-12 text-center">
      <div className="flex size-10 items-center justify-center rounded-full bg-muted">
        <HugeiconsIcon
          icon={BellDotIcon}
          className="size-5 text-muted-foreground"
        />
      </div>
      <div>
        <p className="text-sm font-medium">No tasks yet</p>
        <p className="text-xs text-muted-foreground">
          Create your first task to start tracking work in this track.
        </p>
      </div>
      <NewTaskDialog trackId={trackId} />
    </div>
  );
}
