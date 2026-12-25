ALTER TABLE gifts ADD COLUMN shape TEXT NOT NULL DEFAULT 'classic';
--> statement-breakpoint
ALTER TABLE gifts ADD COLUMN finish TEXT NOT NULL DEFAULT 'solid';
--> statement-breakpoint
ALTER TABLE gifts ADD COLUMN ribbon TEXT NOT NULL DEFAULT 'auto';
