"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubItem,
} from "./ui/sidebar";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Inbox,
  CheckSquare,
  Setting07Icon,
  Plus,
  Target,
  Triangle,
  ChevronRight,
  MoreHorizontal,
  Trash2,
} from "@hugeicons/core-free-icons";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "./ui/collapsible";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Field, FieldError, FieldGroup } from "./ui/field";
import { z } from "zod/v4";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Input } from "./ui/input";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";
import { Id } from "@/convex/_generated/dataModel";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

const items = [
  { id: 1, label: "Inbox", icon: Inbox },
  { id: 2, label: "My Tasks", icon: CheckSquare },
  { id: 3, label: "Settings", icon: Setting07Icon },
];

const createProjectSchema = z.object({
  name: z.string().min(2, "Minimum 2 charcters required"),
  description: z.string().optional(),
});

function CreateProjectDialog() {
  const [open, setOpen] = useState(false);
  const createProject = useMutation(api.project.create);
  const form = useForm({
    resolver: zodResolver(createProjectSchema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  const onSubmit = async (data: z.infer<typeof createProjectSchema>) => {
    try {
      await createProject(data);
      setOpen(false);
      form.reset();
    } catch (e) {
      console.log(e);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <form id="new-pro-form" onSubmit={form.handleSubmit(onSubmit)}>
        <DialogTrigger
          render={
            <SidebarGroupAction>
              <HugeiconsIcon icon={Plus} />
            </SidebarGroupAction>
          }
        />
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New Project</DialogTitle>
            <DialogDescription>
              Create a new project to get started.
            </DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Controller
              control={form.control}
              name="name"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <Input placeholder="Project title" {...field} />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="description"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <Input placeholder="Project description" {...field} />
                </Field>
              )}
            />
          </FieldGroup>
          <Field>
            <DialogFooter>
              <DialogClose
                render={<Button variant={"outline"}>Cancel</Button>}
              />
              <Button
                disabled={form.formState.isSubmitting}
                type="submit"
                form="new-pro-form"
              >
                {form.formState.isSubmitting ? "Creating..." : "Create"}
              </Button>
            </DialogFooter>
          </Field>
        </DialogContent>
      </form>
    </Dialog>
  );
}

const createTrackSchema = z.object({
  name: z.string().min(2, "Minimum 2 charcters required"),
  description: z.string().optional(),
});

function CreateTrackDialog({
  projectId,
  open,
  setOpen,
}: {
  projectId: Id<"projects">;
  open: boolean;
  setOpen: (open: boolean) => void;
}) {
  const createTrack = useMutation(api.track.create);
  const project = useQuery(api.project.get, { projectId });

  const form = useForm({
    resolver: zodResolver(createTrackSchema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  const onSubmit = async (data: z.infer<typeof createTrackSchema>) => {
    try {
      await createTrack({ ...data, projectId });
      setOpen(false);
      form.reset();
    } catch (e) {
      console.log(e);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <form
        id={`new-track-form-${projectId}`}
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className={"flex items-center"}>
              <span className="text-xs text-muted-foreground">
                {project?.name}
              </span>
              <HugeiconsIcon
                className="size-4 text-muted-foreground"
                icon={ChevronRight}
              />{" "}
              New Track
            </DialogTitle>
          </DialogHeader>
          <FieldGroup>
            <Controller
              control={form.control}
              name="name"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <Input placeholder="Track title" {...field} />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="description"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <Input placeholder="Track description" {...field} />
                </Field>
              )}
            />
          </FieldGroup>
          <Field>
            <DialogFooter>
              <DialogClose
                render={<Button variant={"outline"}>Cancel</Button>}
              />
              <Button type="submit" form={`new-track-form-${projectId}`}>
                {form.formState.isSubmitting ? "Creating..." : "Create"}
              </Button>
            </DialogFooter>
          </Field>
        </DialogContent>
      </form>
    </Dialog>
  );
}

export function AppSidebar() {
  return (
    <Sidebar>
      <SidebarHeader>
        <span>Tascboard</span>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarGroupLabel>Application</SidebarGroupLabel>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton>
                    <HugeiconsIcon icon={item.icon} />
                    {item.label}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>
            Projects
            <CreateProjectDialog />
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <ProjectList />
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}

function ProjectList() {
  const projects = useQuery(api.project.getAll);
  const pathname = usePathname();

  return projects?.map((item) => (
    <SidebarMenuItem key={item._id}>
      <Collapsible>
        <CollapsibleTrigger
          render={
            <SidebarMenuAction className="[&>svg]:size-2 left-1 group ">
              <HugeiconsIcon
                className="fill-foreground/25 rotate-90 transition-transform duration-200 group-data-panel-open:rotate-180"
                icon={Triangle}
              />
            </SidebarMenuAction>
          }
        />
        <SidebarMenuButton className="pl-6">
          <HugeiconsIcon icon={Target} />
          {item.name}
        </SidebarMenuButton>
        <ProjectActionMenu projectId={item._id} />
        <CollapsibleContent>
          <SidebarMenuSub>
            {item.tracks.map((track) => {
              const href = `/track/${track._id}`;
              return (
                <SidebarMenuSubItem key={track._id}>
                  <SidebarMenuButton
                    isActive={pathname === href}
                    render={<Link href={href}>{track.name}</Link>}
                  />
                </SidebarMenuSubItem>
              );
            })}
          </SidebarMenuSub>
        </CollapsibleContent>
      </Collapsible>
    </SidebarMenuItem>
  ));
}

function ProjectActionMenu({ projectId }: { projectId: Id<"projects"> }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <CreateTrackDialog open={open} setOpen={setOpen} projectId={projectId} />
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <SidebarMenuAction>
              <HugeiconsIcon icon={MoreHorizontal} />
            </SidebarMenuAction>
          }
        />
        <DropdownMenuContent align="start">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Project Actions</DropdownMenuLabel>
            <DropdownMenuSeparator />

            <DropdownMenuItem
              onClick={() => {
                setOpen(true);
              }}
            >
              <HugeiconsIcon icon={Plus} />
              New Track
            </DropdownMenuItem>
            <DropdownMenuItem>
              <HugeiconsIcon icon={Trash2} />
              Delete
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
