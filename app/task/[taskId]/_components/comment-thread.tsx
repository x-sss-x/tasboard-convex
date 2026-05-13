"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  CheckmarkCircle02Icon,
  MoreHorizontal,
  PencilEdit02Icon,
  Tick02Icon,
  Trash2,
} from "@hugeicons/core-free-icons";

import { api } from "@/convex/_generated/api";
import { Doc, Id } from "@/convex/_generated/dataModel";
import { useDeviceName } from "@/hooks/use-device-name";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { CommentComposer } from "./comment-composer";
import { formatRelative } from "./feed-utils";

export function CommentThread({
  root,
  replies,
  taskId,
}: {
  root: Doc<"comments">;
  replies: Doc<"comments">[];
  taskId: Id<"tasks">;
}) {
  const createComment = useMutation(api.comment.create);
  const deviceName = useDeviceName();
  const [replyOpen, setReplyOpen] = useState(false);

  const handleReply = async (body: string) => {
    try {
      await createComment({
        taskId,
        parentCommentId: root._id,
        deviceName,
        body,
      });
      setReplyOpen(false);
    } catch (e) {
      console.log(e);
    }
  };

  const resolved = root.isResolution || replies.some((r) => r.isResolution);

  return (
    <div
      className={cn(
        "rounded-lg border border-border/60 bg-card/40",
        resolved && "border-emerald-500/40 bg-emerald-500/3",
      )}
    >
      <CommentItem comment={root} />

      {replies.length > 0 && (
        <div className="divide-y divide-border/40 border-t border-border/40">
          {replies.map((reply) => (
            <CommentItem key={reply._id} comment={reply} isReply />
          ))}
        </div>
      )}

      <div className="border-t border-border/40 p-2">
        {replyOpen ? (
          <CommentComposer
            placeholder="Leave a reply..."
            autoFocus
            onSubmit={handleReply}
          />
        ) : (
          <button
            type="button"
            onClick={() => setReplyOpen(true)}
            className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground"
          >
            Leave a reply...
          </button>
        )}
      </div>
    </div>
  );
}

function CommentItem({
  comment,
  isReply = false,
}: {
  comment: Doc<"comments">;
  isReply?: boolean;
}) {
  const editComment = useMutation(api.comment.edit);
  const removeComment = useMutation(api.comment.remove);
  const toggleResolution = useMutation(api.comment.toggleResolution);
  const deviceName = useDeviceName();

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(comment.body);
  const [savedBody, setSavedBody] = useState(comment.body);

  // Sync local draft when the server-side body changes (e.g. someone else edited).
  if (comment.body !== savedBody) {
    setSavedBody(comment.body);
    if (!editing) {
      setDraft(comment.body);
    }
  }

  const isAuthor = comment.deviceName === deviceName;
  const isResolution = !!comment.isResolution;

  const handleSave = async () => {
    const next = draft.trim();
    if (!next || next === comment.body) {
      setEditing(false);
      setDraft(comment.body);
      return;
    }
    try {
      await editComment({
        commentId: comment._id,
        body: next,
        deviceName,
      });
      setEditing(false);
    } catch (e) {
      console.log(e);
    }
  };

  const handleDelete = async () => {
    try {
      await removeComment({ commentId: comment._id, deviceName });
    } catch (e) {
      console.log(e);
    }
  };

  const handleToggleResolution = async () => {
    try {
      await toggleResolution({ commentId: comment._id });
    } catch (e) {
      console.log(e);
    }
  };

  return (
    <div className={cn("group/comment relative p-3", isReply && "pl-4")}>
      <div className="flex items-start gap-2">
        <DeviceAvatar deviceName={comment.deviceName} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-foreground">
              {comment.deviceName}
            </span>
            <span className="text-[0.7rem] text-muted-foreground">
              {formatRelative(comment._creationTime)}
            </span>
            {comment.editedAt && (
              <span className="text-[0.7rem] text-muted-foreground/70">
                (edited)
              </span>
            )}
            {isResolution && (
              <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 text-[0.7rem] font-medium text-emerald-500">
                Resolution
              </span>
            )}
          </div>

          {editing ? (
            <div className="mt-1.5 flex flex-col gap-2">
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                    e.preventDefault();
                    handleSave();
                  }
                  if (e.key === "Escape") {
                    setEditing(false);
                    setDraft(comment.body);
                  }
                }}
                autoFocus
                rows={3}
                className="w-full resize-y rounded-md border border-input bg-input/20 px-2 py-1.5 text-sm leading-relaxed outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 dark:bg-input/30"
              />
              <div className="flex items-center justify-end gap-2">
                <Button
                  type="button"
                  size="xs"
                  variant="ghost"
                  onClick={() => {
                    setEditing(false);
                    setDraft(comment.body);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  size="xs"
                  onClick={handleSave}
                  disabled={!draft.trim() || draft.trim() === comment.body}
                >
                  Save
                </Button>
              </div>
            </div>
          ) : (
            <p className="mt-0.5 text-sm leading-relaxed whitespace-pre-wrap text-foreground">
              {comment.body}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover/comment:opacity-100 has-data-popup-open:opacity-100">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={
              isResolution ? "Unmark resolution" : "Mark as resolution"
            }
            title={isResolution ? "Unmark resolution" : "Mark as resolution"}
            onClick={handleToggleResolution}
            className={cn(
              isResolution && "text-emerald-500 opacity-100",
            )}
          >
            <HugeiconsIcon
              icon={CheckmarkCircle02Icon}
              strokeWidth={2}
            />
          </Button>
          {isAuthor && (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Comment actions"
                  >
                    <HugeiconsIcon icon={MoreHorizontal} />
                  </Button>
                }
              />
              <DropdownMenuContent align="end" className="min-w-40">
                <DropdownMenuItem
                  onClick={() => setEditing(true)}
                  className="gap-2"
                >
                  <HugeiconsIcon icon={PencilEdit02Icon} />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={handleToggleResolution}
                  className="gap-2"
                >
                  <HugeiconsIcon icon={Tick02Icon} />
                  {isResolution ? "Unmark resolution" : "Mark as resolution"}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  onClick={handleDelete}
                  className="gap-2"
                >
                  <HugeiconsIcon icon={Trash2} />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </div>
  );
}

function DeviceAvatar({ deviceName }: { deviceName: string }) {
  const initials = deviceName
    .replace(/[^A-Za-z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
    .slice(0, 2);
  return (
    <span
      aria-hidden
      className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-violet-400 to-fuchsia-500 text-[0.65rem] font-semibold text-white"
    >
      {initials || "·"}
    </span>
  );
}
