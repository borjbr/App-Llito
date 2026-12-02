CREATE TABLE `elemento_viaje` (
	`id` text PRIMARY KEY NOT NULL,
	`viaje_id` text NOT NULL,
	`hogar_id` text NOT NULL,
	`lista` text NOT NULL,
	`categoria` text DEFAULT 'otros' NOT NULL,
	`nombre` text NOT NULL,
	`cantidad` text,
	`creado_por` text,
	`hecho_en` integer,
	`hecho_por` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`viaje_id`) REFERENCES `viaje`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`hogar_id`) REFERENCES `hogar`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`creado_por`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`hecho_por`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `elemento_viaje_viaje_idx` ON `elemento_viaje` (`viaje_id`,`lista`);--> statement-breakpoint
CREATE TABLE `viaje` (
	`id` text PRIMARY KEY NOT NULL,
	`hogar_id` text NOT NULL,
	`origen` text NOT NULL,
	`destino` text NOT NULL,
	`fecha_ida` text,
	`fecha_vuelta` text,
	`creado_por` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`hogar_id`) REFERENCES `hogar`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`creado_por`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `viaje_hogar_idx` ON `viaje` (`hogar_id`,`fecha_ida`);