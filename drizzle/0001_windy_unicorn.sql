CREATE TABLE `hero_guild_members` (
	`id` int AUTO_INCREMENT NOT NULL,
	`guildId` varchar(36) NOT NULL,
	`guestId` varchar(64) NOT NULL,
	`name` varchar(32) NOT NULL,
	`heroId` varchar(24) NOT NULL DEFAULT 'guardian',
	`level` int NOT NULL DEFAULT 1,
	`streak` int NOT NULL DEFAULT 0,
	`discipline` int NOT NULL DEFAULT 100,
	`todayDone` int NOT NULL DEFAULT 0,
	`lastCheckInDay` varchar(10),
	`joinedAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `hero_guild_members_id` PRIMARY KEY(`id`),
	CONSTRAINT `hero_guild_members_guestId_unique` UNIQUE(`guestId`),
	CONSTRAINT `guild_member_pair` UNIQUE(`guildId`,`guestId`)
);
--> statement-breakpoint
CREATE TABLE `hero_guilds` (
	`id` varchar(36) NOT NULL,
	`code` varchar(6) NOT NULL,
	`name` varchar(32) NOT NULL,
	`leaderGuestId` varchar(64) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `hero_guilds_id` PRIMARY KEY(`id`),
	CONSTRAINT `hero_guilds_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE INDEX `guild_members_guild` ON `hero_guild_members` (`guildId`);