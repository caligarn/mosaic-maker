CREATE TABLE `mosaic_pieces` (
	`id` int AUTO_INCREMENT NOT NULL,
	`imageUrl` text NOT NULL,
	`imageKey` varchar(512) NOT NULL,
	`positionX` int NOT NULL,
	`positionY` int NOT NULL,
	`prompt` text NOT NULL,
	`artStyle` varchar(255),
	`colorPalette` text,
	`creatorName` varchar(255),
	`userId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `mosaic_pieces_id` PRIMARY KEY(`id`)
);
