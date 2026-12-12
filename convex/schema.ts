import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
export default defineSchema({
  votes: defineTable({ weights: v.record(v.string(), v.number()), goal: v.string(), createdAt: v.number() }),
  room: defineTable({ key: v.optional(v.string()), name: v.string(), city: v.string(), role: v.string(), linkedin: v.optional(v.string()), missed: v.optional(v.string()), groupWeights: v.record(v.string(), v.number()), createdAt: v.number(), updatedAt: v.optional(v.number()) }).index("by_key", ["key"]),
  anon: defineTable({ sid: v.string(), groupWeights: v.record(v.string(), v.number()), updatedAt: v.number() }).index("by_sid", ["sid"]),
});
