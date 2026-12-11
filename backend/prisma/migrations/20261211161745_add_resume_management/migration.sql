-- AlterTable
ALTER TABLE `student` ADD COLUMN `resumeFileName` VARCHAR(191) NULL,
    ADD COLUMN `resumeOriginalName` VARCHAR(191) NULL,
    ADD COLUMN `resumeSize` INTEGER NULL,
    ADD COLUMN `resumeUploadedAt` DATETIME(3) NULL;
