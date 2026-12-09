-- AlterTable
ALTER TABLE `job` ADD COLUMN `placementDriveId` INTEGER NULL;

-- CreateTable
CREATE TABLE `PlacementDrive` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `companyId` INTEGER NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `description` TEXT NOT NULL,
    `venue` VARCHAR(191) NOT NULL,
    `registrationStart` DATETIME(3) NOT NULL,
    `registrationEnd` DATETIME(3) NOT NULL,
    `driveDate` DATETIME(3) NOT NULL,
    `instructions` TEXT NULL,
    `status` ENUM('UPCOMING', 'ONGOING', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'UPCOMING',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `PlacementDrive_companyId_status_idx`(`companyId`, `status`),
    INDEX `PlacementDrive_status_driveDate_idx`(`status`, `driveDate`),
    INDEX `PlacementDrive_registrationEnd_idx`(`registrationEnd`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Job` ADD CONSTRAINT `Job_placementDriveId_fkey` FOREIGN KEY (`placementDriveId`) REFERENCES `PlacementDrive`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PlacementDrive` ADD CONSTRAINT `PlacementDrive_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `Company`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
