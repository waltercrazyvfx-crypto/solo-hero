import { index, int, mysqlEnum, mysqlTable, text, timestamp, uniqueIndex, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  /** Current Manus team role, separate from this site's role. */
  teamRole: varchar("teamRole", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Party (契約隊伍). Only invite codes, party names and public game progress are stored.
 * Health data (age, height, weight, injuries) never leaves the player's device.
 */
export const guilds = mysqlTable("hero_guilds", {
  id: varchar("id", { length: 36 }).primaryKey(),
  code: varchar("code", { length: 6 }).notNull().unique(),
  name: varchar("name", { length: 32 }).notNull(),
  leaderGuestId: varchar("leaderGuestId", { length: 64 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const guildMembers = mysqlTable(
  "hero_guild_members",
  {
    id: int("id").autoincrement().primaryKey(),
    guildId: varchar("guildId", { length: 36 }).notNull(),
    guestId: varchar("guestId", { length: 64 }).notNull().unique(),
    name: varchar("name", { length: 32 }).notNull(),
    heroId: varchar("heroId", { length: 24 }).default("guardian").notNull(),
    level: int("level").default(1).notNull(),
    streak: int("streak").default(0).notNull(),
    discipline: int("discipline").default(100).notNull(),
    todayDone: int("todayDone").default(0).notNull(),
    lastCheckInDay: varchar("lastCheckInDay", { length: 10 }),
    joinedAt: timestamp("joinedAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => [
    uniqueIndex("guild_member_pair").on(table.guildId, table.guestId),
    index("guild_members_guild").on(table.guildId),
  ],
);

export type Guild = typeof guilds.$inferSelect;
export type GuildMember = typeof guildMembers.$inferSelect;
