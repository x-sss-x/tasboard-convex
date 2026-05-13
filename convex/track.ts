import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const create = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
    projectId: v.id("projects"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("tracks", {
      name: args.name,
      description: args.description,
      projectId: args.projectId,
    });
  },
});

export const get = query({
  args: {
    trackId: v.id("tracks"),
  },
  handler: async (ctx, { trackId }) => {
    const track = await ctx.db.get(trackId);
    if (!track) return null;
    const project = await ctx.db.get(track.projectId);
    return { ...track, project };
  },
});

export const remove = mutation({
  args: {
    trackId: v.id("tracks"),
  },
  handler: async (ctx, { trackId }) => {
    const tasks = await ctx.db
      .query("tasks")
      .withIndex("by_track", (q) => q.eq("trackId", trackId))
      .collect();
    await Promise.all(tasks.map((task) => ctx.db.delete(task._id)));
    return await ctx.db.delete(trackId);
  },
});
