import { mutation, query, internalMutation } from "./_generated/server";
import { v } from "convex/values";
const GROUPS = ["visa", "tax", "business", "cost", "internet", "safety", "openness"];
const ROLES = ["Nomad", "Policymaker", "Business", "Researcher"];
export const join = mutation({
  args: { name: v.string(), city: v.string(), role: v.string(), linkedin: v.optional(v.string()), groupWeights: v.record(v.string(), v.number()) },
  handler: async (ctx, a) => {
    const name = a.name.trim(), city = a.city.trim(), linkedin = (a.linkedin ?? "").trim();
    if (name.length < 1 || name.length > 60) throw new Error("Name must be 1-60 characters");
    if (city.length < 1 || city.length > 60) throw new Error("City must be 1-60 characters");
    if (!ROLES.includes(a.role)) throw new Error("Unknown role");
    if (linkedin && (linkedin.length > 200 || !/^https?:\/\/([a-z]+\.)?linkedin\.com\//i.test(linkedin))) throw new Error("LinkedIn must be a linkedin.com URL");
    const gw: Record<string, number> = {};
    for (const g of GROUPS) { const x = a.groupWeights[g]; if (typeof x !== "number" || !Number.isFinite(x) || x < 0 || x > 100) throw new Error("Weight 0-100 needed: " + g); gw[g] = Math.round(x); }
    return await ctx.db.insert("room", { name, city, role: a.role, linkedin: linkedin || undefined, groupWeights: gw, createdAt: Date.now() });
  },
});
export const state = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db.query("room").order("desc").take(1000);
    return { count: rows.length, people: rows.map((r) => ({ id: r._id, name: r.name, city: r.city, role: r.role, linkedin: r.linkedin ?? null, groupWeights: r.groupWeights })) };
  },
});
export const clearTests = internalMutation({
  args: { all: v.optional(v.boolean()) },
  handler: async (ctx, { all }) => {
    let n = 0;
    for (const r of await ctx.db.query("room").collect()) if (all || r.name === "Test") { await ctx.db.delete(r._id); n++; }
    if (all) for (const r of await ctx.db.query("votes").collect()) { await ctx.db.delete(r._id); n++; }
    return n;
  },
});
