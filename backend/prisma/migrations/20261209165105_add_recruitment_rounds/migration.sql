-- CreateTable
CREATE TABLE `RecruitmentRound` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `jobId` INTEGER NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `type` ENUM('SCREENING', 'APTITUDE', 'CODING', 'GROUP_DISCUSSION', 'TECHNICAL', 'HR', 'INTERVIEW', 'ASSESSMENT', 'OTHER') NOT NULL,
    `roundNumber` INTEGER NOT NULL,
    `description` TEXT NULL,
    `scheduledAt` DATETIME(3) NULL,
    `endsAt` DATETIME(3) NULL,
    `venue` VARCHAR(191) NULL,
    `meetingLink` TEXT NULL,
    `instructions` TEXT NULL,
    `status` ENUM('SCHEDULED', 'ONGOING', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'SCHEDULED',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `RecruitmentRound_jobId_status_idx`(`jobId`, `status`),
    INDEX `RecruitmentRound_scheduledAt_idx`(`scheduledAt`),
    UNIQUE INDEX `RecruitmentRound_jobId_roundNumber_key`(`jobId`, `roundNumber`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `RoundResult` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `roundId` INTEGER NOT NULL,
    `applicationId` INTEGER NOT NULL,
    `status` ENUM('PENDING', 'PASSED', 'FAILED', 'ABSENT') NOT NULL DEFAULT 'PENDING',
    `score` DECIMAL(10, 2) NULL,
    `maxScore` DECIMAL(10, 2) NULL,
    `feedback` TEXT NULL,
    `evaluatedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `RoundResult_applicationId_status_idx`(`applicationId`, `status`),
    INDEX `RoundResult_roundId_status_idx`(`roundId`, `status`),
    UNIQUE INDEX `RoundResult_roundId_applicationId_key`(`roundId`, `applicationId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `RecruitmentRound` ADD CONSTRAINT `RecruitmentRound_jobId_fkey` FOREIGN KEY (`jobId`) REFERENCES `Job`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `RoundResult` ADD CONSTRAINT `RoundResult_roundId_fkey` FOREIGN KEY (`roundId`) REFERENCES `RecruitmentRound`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `RoundResult` ADD CONSTRAINT `RoundResult_applicationId_fkey` FOREIGN KEY (`applicationId`) REFERENCES `Application`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
