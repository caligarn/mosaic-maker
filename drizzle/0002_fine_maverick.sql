ALTER TABLE `mosaic_pieces` ADD `riverPatternId` varchar(64);--> statement-breakpoint
ALTER TABLE `mosaic_pieces` ADD `riverTop` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `mosaic_pieces` ADD `riverRight` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `mosaic_pieces` ADD `riverBottom` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `mosaic_pieces` ADD `riverLeft` int DEFAULT 0 NOT NULL;