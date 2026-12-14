-- Development-only transition: use the new defaults without backfilling style.
ALTER TABLE `Post`
    DROP COLUMN `style`,
    ADD COLUMN `theme` VARCHAR(191) NULL DEFAULT 'default',
    ADD COLUMN `heroType` VARCHAR(191) NULL DEFAULT 'default',
    ADD COLUMN `isInteractiveRoute` BOOLEAN NOT NULL DEFAULT false;
