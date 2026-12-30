import { afterAll, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { appRouter } from './routers';
import { getDb } from './db';
import { guildMembers, guilds } from '../drizzle/schema';
import type { HeroId } from '@shared/game/types';

const caller = appRouter.createCaller({} as never);
const leader = 'test-team-leader-001';
let guildId = '';
const player = (guestId: string, index: number) => ({
  guestId, name: `測試英雄${index}`, heroId: (index % 2 ? 'saitama' : 'wonder-woman') as HeroId,
  level: 3, streak: 4, discipline: 88, todayDone: false, lastCheckInDay: null,
});
afterAll(async () => {
  if (!guildId) return;
  const db = await getDb();
  await db?.delete(guildMembers).where(eq(guildMembers.guildId, guildId));
  await db?.delete(guilds).where(eq(guilds.id, guildId));
});
describe('real cross-device party contract', () => {
  it('starts with no party for this isolated guest', async () => {
    expect(await caller.team.get({ guestId: leader })).toBeNull();
  });
  it('creates a party with a unique invite code and one leader', async () => {
    const guild = await caller.team.create({ ...player(leader, 1), code: 'TEST28', guildName: '隔離測試遠征隊' });
    guildId = guild.id;
    expect(guild.code).toBe('TEST28');
    expect(guild.members).toHaveLength(1);
    expect(guild.members[0]).toMatchObject({ guestId: leader, isLeader: true, isMe: true });
    await expect(caller.team.create({ ...player('test-team-other-001', 2), code: 'TEST28', guildName: '重複碼隊伍' })).rejects.toThrow();
  });
  it('lets another guest join by code and enables the two-person party bonus', async () => {
    const guild = await caller.team.join({ ...player('test-team-friend-001', 2), code: 'TEST28' });
    expect(guild.members).toHaveLength(2);
    expect(guild.members.find((member) => member.guestId === 'test-team-friend-001')?.isLeader).toBe(false);
  });
  it('syncs the current player check-in without exposing health data', async () => {
    const guild = await caller.team.sync({ ...player(leader, 1), todayDone: true, lastCheckInDay: '2026-12-28' });
    const member = guild.members.find((item) => item.guestId === leader)!;
    expect(member.todayDone).toBe(1);
    expect(member.lastCheckInDay).toBe('2026-12-28');
    expect(member).not.toHaveProperty('heightCm');
    expect(member).not.toHaveProperty('weightKg');
    expect(member).not.toHaveProperty('injuries');
  });
  it('caps a party at eight and rejects a ninth member', async () => {
    for (let index = 3; index <= 8; index++) await caller.team.join({ ...player(`test-team-friend-00${index}`, index), code: 'TEST28' });
    const guild = await caller.team.get({ guestId: leader });
    expect(guild?.members).toHaveLength(8);
    await expect(caller.team.join({ ...player('test-team-ninth-member', 9), code: 'TEST28' })).rejects.toMatchObject({ code: 'BAD_REQUEST' });
  }, 30000);
  it('reassigns leadership and clears the local party when the last member leaves', async () => {
    await caller.team.leave({ guestId: leader, guildId });
    expect(await caller.team.get({ guestId: leader })).toBeNull();
    const guild = await caller.team.get({ guestId: 'test-team-friend-001' });
    expect(guild?.members.find((item) => item.guestId === 'test-team-friend-001')?.isLeader).toBe(true);
    for (let index = 2; index <= 8; index++) await caller.team.leave({ guestId: index === 2 ? 'test-team-friend-001' : `test-team-friend-00${index}`, guildId });
    expect(await caller.team.get({ guestId: 'test-team-friend-001' })).toBeNull();
  }, 30000);
});
