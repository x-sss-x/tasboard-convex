import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

const statusValidator = v.union(
  v.literal("todo"),
  v.literal("in_progress"),
  v.literal("done"),
);

const priorityValidator = v.union(
  v.literal("low"),
  v.literal("medium"),
  v.literal("high"),
);

export const create = mutation({
  args: {
    title: v.string(),
    description: v.optional(v.string()),
    status: statusValidator,
    priority: priorityValidator,
    startDate: v.nullable(v.number()),
    endDate: v.nullable(v.number()),
    trackId: v.id("tracks"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("tasks", args);
  },
});

export const getAllByTrack = query({
  args: {
    trackId: v.id("tracks"),
  },
  handler: async (ctx, { trackId }) => {
    return await ctx.db
      .query("tasks")
      .withIndex("by_track", (q) => q.eq("trackId", trackId))
      .collect();
  },
});

export const update = mutation({
  args: {
    taskId: v.id("tasks"),
    body: v.object({
      title: v.optional(v.string()),
      description: v.optional(v.string()),
      status: v.optional(statusValidator),
      priority: v.optional(priorityValidator),
      startDate: v.optional(v.nullable(v.number())),
      endDate: v.optional(v.nullable(v.number())),
    }),
  },
  handler: async (ctx, { taskId, body }) => {
    return await ctx.db.patch(taskId, body);
  },
});

export const remove = mutation({
  args: {
    taskId: v.id("tasks"),
  },
  handler: async (ctx, { taskId }) => {
    return await ctx.db.delete(taskId);
  },
});
