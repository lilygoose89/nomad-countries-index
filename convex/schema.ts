import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
export default defineSchema({
  votes: defineTable({ weights: v.record(v.string(), v.number()), goal: v.string(), createdAt: v.number() }),
});
