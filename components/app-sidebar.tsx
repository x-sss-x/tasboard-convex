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
} from "@hugeicons/core-free-icons";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "./ui/collapsible";

const items = [
  { id: 1, label: "Inbox", icon: Inbox },
  { id: 2, label: "My Tasks", icon: CheckSquare },
  { id: 3, label: "Settings", icon: Setting07Icon },
];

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
            <SidebarGroupAction>
              <HugeiconsIcon icon={Plus} />
            </SidebarGroupAction>
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <ProjectList />
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}

const projects = [
  {
    id: 1,
    name: "Apollo Project",
    tracks: [
      { id: 1, name: "Frontend" },
      { id: 2, name: "UI/UX Design" },
      { id: 3, name: "Backend" },
    ],
  },
  {
    id: 2,
    name: "Admission Matrix",
    tracks: [
      { id: 1, name: "Frontend" },
      { id: 2, name: "Backend" },
      { id: 3, name: "UI/UX Design" },
    ],
  },
  {
    id: 3,
    name: "Fee Master",
    tracks: [
      { id: 1, name: "Frontend" },
      { id: 2, name: "Backend" },
    ],
  },
  {
    id: 4,
    name: "Instello",
    tracks: [
      { id: 1, name: "Frontend" },
      { id: 2, name: "Backend" },
    ],
  },
  {
    id: 5,
    name: "Formex",
    tracks: [
      { id: 1, name: "Frontend" },
      { id: 2, name: "Backend" },
    ],
  },
];

function ProjectList() {
  return projects.map((item) => (
    <SidebarMenuItem key={item.id}>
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

        <CollapsibleContent>
          <SidebarMenuSub>
            {item.tracks.map((track) => (
              <SidebarMenuSubItem key={track.id}>
                <SidebarMenuButton>{track.name}</SidebarMenuButton>
              </SidebarMenuSubItem>
            ))}
          </SidebarMenuSub>
        </CollapsibleContent>
      </Collapsible>
    </SidebarMenuItem>
  ));
}
