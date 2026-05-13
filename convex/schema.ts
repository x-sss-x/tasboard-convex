import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  projects: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
  }),
  tracks: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    projectId: v.id("projects"),
  }).index("by_project", { fields: ["projectId"] }),
  tasks: defineTable({
    title: v.string(),
    description: v.optional(v.string()),
    status: v.union(
      v.literal("todo"),
      v.literal("in_progress"),
      v.literal("done"),
    ),
    priority: v.union(v.literal("low"), v.literal("medium"), v.literal("high")),
    startDate: v.nullable(v.number()),
    endDate: v.nullable(v.number()),
    trackId: v.id("tracks"),
  }).index("by_track", { fields: ["trackId"] }),
});
