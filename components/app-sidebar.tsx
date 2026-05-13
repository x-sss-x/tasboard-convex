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
  PencilEdit02Icon,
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
import { Doc, Id } from "@/convex/_generated/dataModel";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "./ui/alert-dialog";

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

const editProjectSchema = z.object({
  name: z.string().min(2, "Minimum 2 charcters required"),
  description: z.string().optional(),
});

function EditProjectDialog({
  project,
  open,
  setOpen,
}: {
  project: Doc<"projects">;
  open: boolean;
  setOpen: (open: boolean) => void;
}) {
  const updateProject = useMutation(api.project.update);
  const form = useForm({
    resolver: zodResolver(editProjectSchema),
    values: {
      name: project.name,
      description: project.description ?? "",
    },
  });

  const onSubmit = async (data: z.infer<typeof editProjectSchema>) => {
    try {
      await updateProject({
        projectId: project._id,
        body: {
          name: data.name,
          description: data.description ?? "",
        },
      });
      setOpen(false);
    } catch (e) {
      console.log(e);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <form
        id={`edit-pro-form-${project._id}`}
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Project</DialogTitle>
            <DialogDescription>
              Update the project name and description.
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
                form={`edit-pro-form-${project._id}`}
              >
                {form.formState.isSubmitting ? "Saving..." : "Save"}
              </Button>
            </DialogFooter>
          </Field>
        </DialogContent>
      </form>
    </Dialog>
  );
}

function DeleteProjectAlert({
  projectId,
  projectName,
  open,
  setOpen,
}: {
  projectId: Id<"projects">;
  projectName: string;
  open: boolean;
  setOpen: (open: boolean) => void;
}) {
  const removeProject = useMutation(api.project.remove);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (deleting) return;
    setDeleting(true);
    try {
      await removeProject({ projectId });
      setOpen(false);
    } catch (e) {
      console.log(e);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete project?</AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently delete{" "}
            <span className="font-medium text-foreground">{projectName}</span>{" "}
            along with all of its tracks, tasks, labels, subtasks, comments,
            and activity. This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={deleting}
            onClick={(e) => {
              e.preventDefault();
              void handleDelete();
            }}
          >
            {deleting ? "Deleting..." : "Delete project"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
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

const editTrackSchema = z.object({
  name: z.string().min(2, "Minimum 2 charcters required"),
  description: z.string().optional(),
});

function EditTrackDialog({
  track,
  open,
  setOpen,
}: {
  track: Doc<"tracks">;
  open: boolean;
  setOpen: (open: boolean) => void;
}) {
  const updateTrack = useMutation(api.track.update);
  const project = useQuery(api.project.get, { projectId: track.projectId });
  const form = useForm({
    resolver: zodResolver(editTrackSchema),
    values: {
      name: track.name,
      description: track.description ?? "",
    },
  });

  const onSubmit = async (data: z.infer<typeof editTrackSchema>) => {
    try {
      await updateTrack({
        trackId: track._id,
        body: {
          name: data.name,
          description: data.description ?? "",
        },
      });
      setOpen(false);
    } catch (e) {
      console.log(e);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <form
        id={`edit-track-form-${track._id}`}
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center">
              <span className="text-xs text-muted-foreground">
                {project?.name}
              </span>
              <HugeiconsIcon
                className="size-4 text-muted-foreground"
                icon={ChevronRight}
              />{" "}
              Edit Track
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
              <Button
                disabled={form.formState.isSubmitting}
                type="submit"
                form={`edit-track-form-${track._id}`}
              >
                {form.formState.isSubmitting ? "Saving..." : "Save"}
              </Button>
            </DialogFooter>
          </Field>
        </DialogContent>
      </form>
    </Dialog>
  );
}

function DeleteTrackAlert({
  trackId,
  trackName,
  open,
  setOpen,
}: {
  trackId: Id<"tracks">;
  trackName: string;
  open: boolean;
  setOpen: (open: boolean) => void;
}) {
  const removeTrack = useMutation(api.track.remove);
  const pathname = usePathname();
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (deleting) return;
    setDeleting(true);
    try {
      await removeTrack({ trackId });
      setOpen(false);
      if (pathname?.startsWith(`/track/${trackId}`)) {
        router.push("/");
      }
    } catch (e) {
      console.log(e);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete track?</AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently delete{" "}
            <span className="font-medium text-foreground">{trackName}</span>{" "}
            along with all of its tasks, subtasks, comments, and activity. This
            action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={deleting}
            onClick={(e) => {
              e.preventDefault();
              void handleDelete();
            }}
          >
            {deleting ? "Deleting..." : "Delete track"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function TrackActionMenu({ track }: { track: Doc<"tracks"> }) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <>
      <EditTrackDialog track={track} open={editOpen} setOpen={setEditOpen} />
      <DeleteTrackAlert
        trackId={track._id}
        trackName={track.name}
        open={deleteOpen}
        setOpen={setDeleteOpen}
      />
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <SidebarMenuAction className="top-0.5 size-5 group-hover/menu-sub-item:opacity-100 group-focus-within/menu-sub-item:opacity-100 aria-expanded:opacity-100 md:opacity-0">
              <HugeiconsIcon icon={MoreHorizontal} />
            </SidebarMenuAction>
          }
        />
        <DropdownMenuContent align="start">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Track Actions</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setEditOpen(true)}>
              <HugeiconsIcon icon={PencilEdit02Icon} />
              Edit
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setDeleteOpen(true)}
            >
              <HugeiconsIcon icon={Trash2} />
              Delete
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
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
        <ProjectActionMenu project={item} />
        <CollapsibleContent>
          <SidebarMenuSub>
            {item.tracks.map((track) => {
              const href = `/track/${track._id}`;
              return (
                <SidebarMenuSubItem key={track._id}>
                  <SidebarMenuButton
                    isActive={pathname === href}
                    className="pr-7"
                    render={<Link href={href}>{track.name}</Link>}
                  />
                  <TrackActionMenu track={track} />
                </SidebarMenuSubItem>
              );
            })}
          </SidebarMenuSub>
        </CollapsibleContent>
      </Collapsible>
    </SidebarMenuItem>
  ));
}

function ProjectActionMenu({ project }: { project: Doc<"projects"> }) {
  const [createTrackOpen, setCreateTrackOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <>
      <CreateTrackDialog
        open={createTrackOpen}
        setOpen={setCreateTrackOpen}
        projectId={project._id}
      />
      <EditProjectDialog
        project={project}
        open={editOpen}
        setOpen={setEditOpen}
      />
      <DeleteProjectAlert
        projectId={project._id}
        projectName={project.name}
        open={deleteOpen}
        setOpen={setDeleteOpen}
      />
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

            <DropdownMenuItem onClick={() => setCreateTrackOpen(true)}>
              <HugeiconsIcon icon={Plus} />
              New Track
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setEditOpen(true)}>
              <HugeiconsIcon icon={PencilEdit02Icon} />
              Edit
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setDeleteOpen(true)}
            >
              <HugeiconsIcon icon={Trash2} />
              Delete
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
