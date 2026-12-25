ALTER TABLE gifts ADD COLUMN admin_export INTEGER NOT NULL DEFAULT 0 CHECK (admin_export IN (0,1));
