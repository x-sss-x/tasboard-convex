"use client";

import { useMemo } from "react";
import { useMutation, useQuery } from "convex/react";

import { api } from "@/convex/_generated/api";
import { Doc, Id } from "@/convex/_generated/dataModel";
import { useDeviceName } from "@/hooks/use-device-name";
import { cn } from "@/lib/utils";

import { CommentComposer } from "./comment-composer";
import { CommentThread } from "./comment-thread";
import { formatRelative } from "./feed-utils";

type FeedItem =
  | { kind: "activity"; ts: number; activity: Doc<"activities"> }
  | {
      kind: "thread";
      ts: number;
      root: Doc<"comments">;
      replies: Doc<"comments">[];
    };

export function ActivityFeed({ taskId }: { taskId: Id<"tasks"> }) {
  const activities = useQuery(api.activity.listByTask, { taskId });
  const comments = useQuery(api.comment.listByTask, { taskId });
  const createComment = useMutation(api.comment.create);
  const deviceName = useDeviceName();

  const feed: FeedItem[] | null = useMemo(() => {
    if (!activities || !comments) return null;

    const items: FeedItem[] = activities.map((a) => ({
      kind: "activity",
      ts: a._creationTime,
      activity: a,
    }));

    const roots = comments.filter((c) => c.parentCommentId === null);
    const repliesByRoot = new Map<Id<"comments">, Doc<"comments">[]>();
    for (const c of comments) {
      if (c.parentCommentId) {
        const list = repliesByRoot.get(c.parentCommentId) ?? [];
        list.push(c);
        repliesByRoot.set(c.parentCommentId, list);
      }
    }

    for (const root of roots) {
      const replies = (repliesByRoot.get(root._id) ?? []).sort(
        (a, b) => a._creationTime - b._creationTime,
      );
      items.push({
        kind: "thread",
        ts: root._creationTime,
        root,
        replies,
      });
    }

    items.sort((a, b) => a.ts - b.ts);
    return items;
  }, [activities, comments]);

  const handleCreateComment = async (body: string) => {
    try {
      await createComment({
        taskId,
        parentCommentId: null,
        deviceName,
        body,
      });
    } catch (e) {
      console.log(e);
    }
  };

  return (
    <section>
      <h2 className="mb-3 text-xs font-medium tracking-wide uppercase text-muted-foreground">
        Activity
      </h2>

      {feed === null ? (
        <p className="text-xs text-muted-foreground">Loading activity…</p>
      ) : feed.length === 0 ? (
        <p className="mb-4 text-xs text-muted-foreground">No activity yet.</p>
      ) : (
        <div className="mb-4 space-y-2">
          {feed.map((item) => {
            if (item.kind === "activity") {
              return (
                <ActivityRow
                  key={item.activity._id}
                  activity={item.activity}
                />
              );
            }
            return (
              <CommentThread
                key={item.root._id}
                root={item.root}
                replies={item.replies}
                taskId={taskId}
              />
            );
          })}
        </div>
      )}

      <CommentComposer
        placeholder="Leave a comment..."
        onSubmit={handleCreateComment}
      />
    </section>
  );
}

function ActivityRow({ activity }: { activity: Doc<"activities"> }) {
  const { device, body } = renderActivity(activity);

  return (
    <div className="flex items-start gap-2 px-3 py-1.5">
      <span
        aria-hidden
        className="mt-1.5 inline-block size-1.5 shrink-0 rounded-full bg-muted-foreground/50"
      />
      <p className="text-xs leading-relaxed text-muted-foreground">
        <span className="font-medium text-foreground">{device}</span> {body}
        <span className="ml-2 text-[0.7rem] text-muted-foreground/70">
          {formatRelative(activity._creationTime)}
        </span>
      </p>
    </div>
  );
}

const STATUS_LABEL: Record<string, string> = {
  todo: "Todo",
  in_progress: "In Progress",
  done: "Done",
};

const PRIORITY_LABEL: Record<string, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

function renderActivity(activity: Doc<"activities">) {
  const device = activity.deviceName;
  const from = activity.fromValue;
  const to = activity.toValue;
  const meta = activity.meta;

  switch (activity.kind) {
    case "created":
      return {
        device,
        body: <>created this task {to && <Quote>{to}</Quote>}</>,
      };
    case "title_changed":
      return {
        device,
        body: (
          <>
            renamed from <Quote>{from ?? ""}</Quote> to{" "}
            <Quote>{to ?? ""}</Quote>
          </>
        ),
      };
    case "status_changed":
      return {
        device,
        body: (
          <>
            changed status from <Chip>{STATUS_LABEL[from ?? ""] ?? from}</Chip>{" "}
            to <Chip>{STATUS_LABEL[to ?? ""] ?? to}</Chip>
          </>
        ),
      };
    case "priority_changed":
      return {
        device,
        body: (
          <>
            changed priority from{" "}
            <Chip>{PRIORITY_LABEL[from ?? ""] ?? from}</Chip> to{" "}
            <Chip>{PRIORITY_LABEL[to ?? ""] ?? to}</Chip>
          </>
        ),
      };
    case "due_date_changed":
      return {
        device,
        body: (
          <>
            changed due date{" "}
            {from ? (
              <>
                from <Chip>{formatDate(from)}</Chip>
              </>
            ) : null}{" "}
            to <Chip>{to ? formatDate(to) : "none"}</Chip>
          </>
        ),
      };
    case "label_added": {
      const labels = parseLabelList(meta);
      return {
        device,
        body: (
          <>
            {labels.length > 1 ? "added labels " : "added label "}
            <LabelChips labels={labels} />
          </>
        ),
      };
    }
    case "label_removed": {
      const labels = parseLabelList(meta);
      return {
        device,
        body: (
          <>
            {labels.length > 1 ? "removed labels " : "removed label "}
            <LabelChips labels={labels} />
          </>
        ),
      };
    }
    default:
      return { device, body: <>made a change</> };
  }
}

function parseLabelList(meta: string | undefined): string[] {
  if (!meta) return [];
  // Newline is our canonical separator for multi-label entries; we still
  // fall back to splitting on commas so legacy single-label entries keep
  // rendering correctly.
  const raw = meta.includes("\n") ? meta.split("\n") : [meta];
  return raw.map((s) => s.trim()).filter((s) => s.length > 0);
}

function LabelChips({ labels }: { labels: string[] }) {
  if (labels.length === 0) return null;
  return (
    <>
      {labels.map((name, i) => (
        <span key={`${name}-${i}`}>
          {i > 0 ? ", " : null}
          <Chip>{name}</Chip>
        </span>
      ))}
    </>
  );
}

function Quote({ children }: { children: React.ReactNode }) {
  return (
    <span className="font-medium text-foreground">
      &ldquo;{children}&rdquo;
    </span>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded border border-border/60 bg-muted/50 px-1 py-0.5 text-[0.7rem] font-medium text-foreground",
      )}
    >
      {children}
    </span>
  );
}

function formatDate(raw: string) {
  const ts = Number(raw);
  if (!Number.isFinite(ts)) return raw;
  return new Date(ts).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
