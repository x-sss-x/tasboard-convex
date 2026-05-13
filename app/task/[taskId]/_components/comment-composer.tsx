"use client";

import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUp01Icon } from "@hugeicons/core-free-icons";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function CommentComposer({
  placeholder = "Leave a comment...",
  onSubmit,
  autoFocus = false,
  className,
}: {
  placeholder?: string;
  onSubmit: (body: string) => Promise<void> | void;
  autoFocus?: boolean;
  className?: string;
}) {
  const [value, setValue] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    const body = value.trim();
    if (!body || submitting) return;
    setSubmitting(true);
    try {
      await onSubmit(body);
      setValue("");
    } catch (e) {
      console.log(e);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      className={cn(
        "flex items-end gap-2 rounded-lg border border-border/60 bg-card/40 px-3 py-2",
        className,
      )}
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmit();
      }}
    >
      <textarea
        autoFocus={autoFocus}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            handleSubmit();
          }
        }}
        placeholder={placeholder}
        rows={1}
        className="min-h-7 flex-1 resize-none bg-transparent text-sm leading-relaxed text-foreground outline-none placeholder:text-muted-foreground"
      />
      <Button
        type="submit"
        size="icon-sm"
        variant={value.trim() ? "default" : "ghost"}
        disabled={!value.trim() || submitting}
        aria-label="Post comment"
      >
        <HugeiconsIcon icon={ArrowUp01Icon} strokeWidth={2.5} />
      </Button>
    </form>
  );
}
