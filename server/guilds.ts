import { TRPCError } from "@trpc/server";
import { and, asc, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { guildMembers, guilds, type GuildMember } from "../drizzle/schema";
import { HERO_IDS } from "../shared/game/heroes";
import { getDb } from "./db";
import { publicProcedure, router } from "./_core/trpc";

export const INVITE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const MAX_TEAM_SIZE = 8;
const CODE_PATTERN = /^[A-HJ-NP-Z2-9]{6}$/;
const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const playerInput = z.object({
  guestId: z.string().min(8).max(64),
  name: z.string().max(64).optional(),
  heroId: z.enum(HERO_IDS).default("guardian"),
  level: z.number().int().min(1).max(9999).default(1),
  streak: z.number().int().min(0).max(99999).default(0),
  discipline: z.number().int().min(1).max(99999).default(100),
  todayDone: z.boolean().default(false),
  lastCheckInDay: z.string().regex(DAY_PATTERN).nullable().default(null),
});

type PlayerInput = z.infer<typeof playerInput>;

async function requireDb() {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "隊伍服務暫時未能連線，請稍後再試。" });
  return db;
}

function cleanName(name?: string) {
  return (name ?? "").trim().slice(0, 20) || "無名英雄";
}

function memberValues(input: PlayerInput) {
  return {
    guestId: input.guestId,
    name: cleanName(input.name),
    heroId: input.heroId,
    level: input.level,
    streak: input.streak,
    discipline: input.discipline,
    todayDone: input.todayDone ? 1 : 0,
    lastCheckInDay: input.lastCheckInDay,
  };
}

async function loadGuild(db: Awaited<ReturnType<typeof requireDb>>, guildId: string, guestId: string) {
  const guildRows = await db.select().from(guilds).where(eq(guilds.id, guildId)).limit(1);
  const guild = guildRows[0];
  if (!guild) return null;
  const members = await db
    .select()
    .from(guildMembers)
    .where(eq(guildMembers.guildId, guildId))
    .orderBy(asc(guildMembers.joinedAt), asc(guildMembers.id));
  return {
    id: guild.id,
    code: guild.code,
    name: guild.name,
    createdAt: guild.createdAt,
    members: members.map((member) => publicMember(member, guild.leaderGuestId, guestId)),
  };
}

// Only game-facing fields are exposed. Health data never reaches the server.
function publicMember(member: GuildMember, leaderGuestId: string, guestId: string) {
  return {
    guestId: member.guestId,
    name: member.name,
    heroId: member.heroId,
    level: member.level,
    streak: member.streak,
    discipline: member.discipline,
    todayDone: member.todayDone,
    lastCheckInDay: member.lastCheckInDay,
    isLeader: member.guestId === leaderGuestId,
    isMe: member.guestId === guestId,
    joinedAt: member.joinedAt,
  };
}

function newGuildId() {
  return globalThis.crypto?.randomUUID?.() ?? `guild-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Remove a guest from a party, handing leadership to the earliest remaining member. */
async function removeFromGuild(db: Awaited<ReturnType<typeof requireDb>>, guestId: string, guildId: string) {
  await db.delete(guildMembers).where(and(eq(guildMembers.guildId, guildId), eq(guildMembers.guestId, guestId)));
  const remaining = await db
    .select()
    .from(guildMembers)
    .where(eq(guildMembers.guildId, guildId))
    .orderBy(asc(guildMembers.joinedAt), asc(guildMembers.id));
  if (remaining.length === 0) {
    await db.delete(guilds).where(eq(guilds.id, guildId));
    return;
  }
  const guildRows = await db.select().from(guilds).where(eq(guilds.id, guildId)).limit(1);
  if (guildRows[0]?.leaderGuestId === guestId) {
    await db.update(guilds).set({ leaderGuestId: remaining[0].guestId }).where(eq(guilds.id, guildId));
  }
}

export const teamRouter = router({
  get: publicProcedure.input(z.object({ guestId: z.string().min(8).max(64) })).query(async ({ input }) => {
    const db = await requireDb();
    const rows = await db.select().from(guildMembers).where(eq(guildMembers.guestId, input.guestId)).limit(1);
    const member = rows[0];
    if (!member) return null;
    return loadGuild(db, member.guildId, input.guestId);
  }),

  create: publicProcedure
    .input(playerInput.extend({ code: z.string().trim().toUpperCase(), guildName: z.string().trim().min(2).max(20) }))
    .mutation(async ({ input }) => {
      const db = await requireDb();
      if (!CODE_PATTERN.test(input.code)) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "邀請碼需為 6 位英文（不含 I、O）或數字 2–9。" });
      }
      const existingCode = await db.select({ id: guilds.id }).from(guilds).where(eq(guilds.code, input.code)).limit(1);
      if (existingCode[0]) throw new TRPCError({ code: "CONFLICT", message: "這個邀請碼已被其他隊伍使用，請換一個。" });

      const current = await db.select().from(guildMembers).where(eq(guildMembers.guestId, input.guestId)).limit(1);
      if (current[0]) await removeFromGuild(db, input.guestId, current[0].guildId);

      const id = newGuildId();
      await db.insert(guilds).values({ id, code: input.code, name: input.guildName, leaderGuestId: input.guestId });
      await db.insert(guildMembers).values({ ...memberValues(input), guildId: id });
      return loadGuild(db, id, input.guestId);
    }),

  join: publicProcedure.input(playerInput.extend({ code: z.string().trim().toUpperCase() })).mutation(async ({ input }) => {
    const db = await requireDb();
    if (!CODE_PATTERN.test(input.code)) throw new TRPCError({ code: "BAD_REQUEST", message: "邀請碼為 6 位英文或數字。" });
    const guildRows = await db.select().from(guilds).where(eq(guilds.code, input.code)).limit(1);
    const guild = guildRows[0];
    if (!guild) throw new TRPCError({ code: "NOT_FOUND", message: "找不到這個邀請碼，請向隊長確認。" });

    const current = await db.select().from(guildMembers).where(eq(guildMembers.guestId, input.guestId)).limit(1);
    const already = current[0]?.guildId === guild.id;
    if (!already && current[0]) await removeFromGuild(db, input.guestId, current[0].guildId);

    if (already) {
      await db.update(guildMembers).set(memberValues(input)).where(eq(guildMembers.guestId, input.guestId));
      return loadGuild(db, guild.id, input.guestId);
    }

    const countRows = await db.select({ count: sql<number>`count(*)` }).from(guildMembers).where(eq(guildMembers.guildId, guild.id));
    if (Number(countRows[0]?.count ?? 0) >= MAX_TEAM_SIZE) {
      throw new TRPCError({ code: "BAD_REQUEST", message: `隊伍已滿（最多 ${MAX_TEAM_SIZE} 人）。` });
    }
    await db.insert(guildMembers).values({ ...memberValues(input), guildId: guild.id });
    return loadGuild(db, guild.id, input.guestId);
  }),

  sync: publicProcedure.input(playerInput).mutation(async ({ input }) => {
    const db = await requireDb();
    const rows = await db.select().from(guildMembers).where(eq(guildMembers.guestId, input.guestId)).limit(1);
    const member = rows[0];
    if (!member) return null;
    await db.update(guildMembers).set(memberValues(input)).where(eq(guildMembers.guestId, input.guestId));
    return loadGuild(db, member.guildId, input.guestId);
  }),

  leave: publicProcedure
    .input(z.object({ guestId: z.string().min(8).max(64), guildId: z.string().min(1).max(64) }))
    .mutation(async ({ input }) => {
      const db = await requireDb();
      await removeFromGuild(db, input.guestId, input.guildId);
      return { success: true } as const;
    }),
});
