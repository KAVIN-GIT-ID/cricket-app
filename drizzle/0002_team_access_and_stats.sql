CREATE TABLE `team_stats` (
	`id` text PRIMARY KEY NOT NULL,
	`team_id` text NOT NULL,
	`snapshot` text,
	FOREIGN KEY (`team_id`) REFERENCES `teams`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_past_matches` (
	`owner_id` text NOT NULL,
	`team_name` text NOT NULL,
	`key` text PRIMARY KEY NOT NULL,
	`played_on` text NOT NULL,
	`data` text NOT NULL,
	FOREIGN KEY (`owner_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_past_matches`("owner_id", "team_name", "key", "played_on", "data") SELECT "owner_id", "team_name", "key", "played_on", "data" FROM `past_matches`;--> statement-breakpoint
DROP TABLE `past_matches`;--> statement-breakpoint
ALTER TABLE `__new_past_matches` RENAME TO `past_matches`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
ALTER TABLE `matches` ADD `stats` text;--> statement-breakpoint
ALTER TABLE `users` ADD `email` text DEFAULT '' NOT NULL;