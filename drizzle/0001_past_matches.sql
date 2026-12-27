CREATE TABLE `past_matches` (
	`owner_id` text NOT NULL,
	`team_name` text NOT NULL,
	`key` text NOT NULL,
	`played_on` text NOT NULL,
	`data` text NOT NULL,
	PRIMARY KEY(`owner_id`, `key`),
	FOREIGN KEY (`owner_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
