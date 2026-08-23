PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_posts` (
	`uri` text PRIMARY KEY NOT NULL,
	`cid` text,
	`indexedAt` text,
	`text` text,
	`discord_id` text,
	`claude_answer` text,
	`confirmed` integer DEFAULT true,
	`reported` integer DEFAULT false
);
--> statement-breakpoint
INSERT INTO `__new_posts`("uri", "cid", "indexedAt", "text", "discord_id", "claude_answer", "confirmed", "reported")
SELECT "uri", "cid", "indexedAt", "text", "discord_id", "claude_answer", "confirmed", "reported"
FROM `posts` AS `candidate`
WHERE `candidate`.`uri` IS NOT NULL
	AND `candidate`.`rowid` = (
		SELECT `existing`.`rowid`
		FROM `posts` AS `existing`
		WHERE `existing`.`uri` = `candidate`.`uri`
		ORDER BY `existing`.`indexedAt` ASC, `existing`.`rowid` ASC
		LIMIT 1
	);--> statement-breakpoint
DROP TABLE `posts`;--> statement-breakpoint
ALTER TABLE `__new_posts` RENAME TO `posts`;--> statement-breakpoint
PRAGMA foreign_keys=ON;
