"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  Cancel01Icon,
  Plus,
} from "@hugeicons/core-free-icons";

import { api } from "@/convex/_generated/api";
import { Doc, Id } from "@/convex/_generated/dataModel";
import { useDeviceName } from "@/hooks/use-device-name";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxSeparator,
  ComboboxTrigger,
} from "@/components/ui/combobox";

const LABEL_COLORS: ReadonlyArray<{ name: string; value: string }> = [
  { name: "Grey", value: "#cbd5e1" },
  { name: "Dark Grey", value: "#94a3b8" },
  { name: "Purple", value: "#7c3aed" },
  { name: "Teal", value: "#22d3ee" },
  { name: "Green", value: "#10b981" },
  { name: "Yellow", value: "#facc15" },
  { name: "Orange", value: "#fb923c" },
  { name: "Pink", value: "#f9a8d4" },
  { name: "Red", value: "#f43f5e" },
];

type PickerStep = "labels" | "color";

export function LabelsPicker({
  taskId,
  projectId,
  selectedLabels,
}: {
  taskId: Id<"tasks">;
  projectId: Id<"projects">;
  selectedLabels: Doc<"labels">[];
}) {
  const labelsQuery = useQuery(api.label.listByProject, { projectId });
  const allLabels = useMemo(() => labelsQuery ?? [], [labelsQuery]);
  const createLabel = useMutation(api.label.create);
  const attach = useMutation(api.label.attachToTask);
  const detach = useMutation(api.label.detachFromTask);
  const deviceName = useDeviceName();

  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<PickerStep>("labels");
  const [query, setQuery] = useState("");
  const [pendingName, setPendingName] = useState("");
  const [highlightedLabelId, setHighlightedLabelId] = useState<
    Id<"labels"> | undefined
  >();

  const trimmedQuery = query.trim();
  const selectedIdSet = useMemo(
    () => new Set(selectedLabels.map((l) => l._id)),
    [selectedLabels],
  );
  const exactMatch = useMemo(() => {
    if (!trimmedQuery) return undefined;
    const lower = trimmedQuery.toLowerCase();
    return allLabels.find((l) => l.name.toLowerCase() === lower);
  }, [allLabels, trimmedQuery]);

  const resetPicker = () => {
    setStep("labels");
    setQuery("");
    setPendingName("");
    setHighlightedLabelId(undefined);
  };

  const handleValueChange = async (next: Doc<"labels">[]) => {
    const nextIds = new Set(next.map((l) => l._id));
    const additions = next.filter((l) => !selectedIdSet.has(l._id));
    const removals = selectedLabels.filter((l) => !nextIds.has(l._id));
    try {
      await Promise.all([
        ...additions.map((l) =>
          attach({ taskId, labelId: l._id, deviceName }),
        ),
        ...removals.map((l) =>
          detach({ taskId, labelId: l._id, deviceName }),
        ),
      ]);
    } catch (e) {
      console.log(e);
    }
  };

  const startCreate = () => {
    if (!trimmedQuery) return;
    if (exactMatch) {
      if (!selectedIdSet.has(exactMatch._id)) {
        void handleValueChange([...selectedLabels, exactMatch]);
      }
      setOpen(false);
      resetPicker();
      return;
    }
    setPendingName(trimmedQuery);
    setStep("color");
  };

  const createAndAttach = async (color: string) => {
    const name = pendingName.trim();
    if (!name) return;
    try {
      const labelId = await createLabel({ projectId, name, color });
      await attach({ taskId, labelId, deviceName });
    } catch (e) {
      console.log(e);
    }
    setOpen(false);
    resetPicker();
  };

  const showCreateRow = step === "labels" && trimmedQuery && !exactMatch;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {selectedLabels.map((label) => (
        <span
          key={label._id}
          className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-muted/40 px-2 py-0.5 text-xs"
        >
          <span
            aria-hidden
            className="size-1.5 rounded-full"
            style={{ backgroundColor: label.color }}
          />
          <span>{label.name}</span>
          <button
            type="button"
            aria-label={`Remove label ${label.name}`}
            onClick={() =>
              detach({ taskId, labelId: label._id, deviceName }).catch((e) =>
                console.log(e),
              )
            }
            className="ml-0.5 text-muted-foreground hover:text-foreground"
          >
            <HugeiconsIcon
              icon={Cancel01Icon}
              strokeWidth={2.5}
              className="size-2.5"
            />
          </button>
        </span>
      ))}

      <Combobox<Doc<"labels">, true>
        multiple
        open={open}
        onOpenChange={(nextOpen) => {
          setOpen(nextOpen);
          if (!nextOpen) resetPicker();
        }}
        items={allLabels}
        value={selectedLabels}
        onValueChange={(next) => {
          void handleValueChange(next);
        }}
        inputValue={query}
        onInputValueChange={(value) => setQuery(value)}
        itemToStringLabel={(label) => label.name}
        isItemEqualToValue={(a, b) => a._id === b._id}
        onItemHighlighted={(value) => setHighlightedLabelId(value?._id)}
      >
        <ComboboxTrigger
          render={
            <Button
              variant="outline"
              size="xs"
              className="gap-1 rounded-full border-dashed px-2"
            >
              <HugeiconsIcon icon={Plus} strokeWidth={2.5} />
              {selectedLabels.length === 0 ? "Labels" : null}
            </Button>
          }
        />

        <ComboboxContent className="w-72 p-0">
          {step === "labels" ? (
            <>
              <ComboboxInput
                placeholder="Change or add labels..."
                showTrigger={false}
                onKeyDown={(e) => {
                  if (
                    e.key === "Enter" &&
                    trimmedQuery &&
                    !exactMatch &&
                    !highlightedLabelId
                  ) {
                    e.preventDefault();
                    startCreate();
                  }
                }}
              />

              <ComboboxList>
                <ComboboxCollection>
                  {(label: Doc<"labels">) => (
                    <ComboboxItem
                      key={label._id}
                      value={label}
                      className="gap-3 px-3 py-2 text-sm"
                    >
                      <span
                        aria-hidden
                        className="size-2.5 rounded-full"
                        style={{ backgroundColor: label.color }}
                      />
                      <span className="flex-1 truncate text-sm">
                        {label.name}
                      </span>
                    </ComboboxItem>
                  )}
                </ComboboxCollection>
                <ComboboxEmpty>No matching labels.</ComboboxEmpty>
              </ComboboxList>

              {showCreateRow && (
                <>
                  <ComboboxSeparator />
                  <div className="p-1">
                    <button
                      type="button"
                      onClick={startCreate}
                      className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-foreground/10"
                    >
                      <HugeiconsIcon
                        icon={Plus}
                        strokeWidth={2.5}
                        className="size-3.5"
                      />
                      <span>
                        Create new label{" "}
                        <span className="text-muted-foreground">
                          &quot;{trimmedQuery}&quot;
                        </span>
                      </span>
                    </button>
                  </div>
                </>
              )}
            </>
          ) : (
            <ColorStep
              labelName={pendingName}
              onBack={() => setStep("labels")}
              onPickColor={createAndAttach}
            />
          )}
        </ComboboxContent>
      </Combobox>
    </div>
  );
}

function ColorStep({
  labelName,
  onBack,
  onPickColor,
}: {
  labelName: string;
  onBack: () => void;
  onPickColor: (color: string) => void;
}) {
  return (
    <>
      <div className="flex items-center gap-2 border-b border-border/50 px-3 py-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to labels"
          className="text-muted-foreground transition-colors hover:text-foreground"
        >
          <HugeiconsIcon
            icon={ArrowLeft01Icon}
            strokeWidth={2}
            className="size-3.5"
          />
        </button>
        <p className="text-sm text-muted-foreground">
          Pick a color for{" "}
          <span className="text-foreground">{labelName}</span>
        </p>
      </div>
      <div className="max-h-72 overflow-y-auto p-1">
        {LABEL_COLORS.map((color) => (
          <button
            type="button"
            key={color.value}
            onClick={() => onPickColor(color.value)}
            className={cn(
              "flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm",
              "hover:bg-foreground/10",
            )}
          >
            <span
              aria-hidden
              className="size-2.5 rounded-full"
              style={{ backgroundColor: color.value }}
            />
            <span>{color.name}</span>
          </button>
        ))}
      </div>
    </>
  );
}
