# CampusConnect - Backup and Recovery

## 1. Overview

CampusConnect uses MySQL for structured data and local
file storage for uploaded student resumes.

The backup system protects both database records
and uploaded files against accidental data loss.

## 2. Backup Scope

- Development database: campusconnect
- Test database: campusconnect_test
- Development resume storage: backend/storage/resumes
- Test resume storage: backend/storage/test-resumes

## 3. Technologies

| Technology | Purpose |
|---|---|
| mysqldump | Logical database backup |
| MySQL CLI | Database restoration |
| PowerShell | Backup automation |
| File System | Resume file backup |
| Git | Script and documentation version control |

## 4. Backup Location

All backups are stored outside the project repository:

D:\CampusConnect-Backups

Each backup receives a timestamped directory containing:

- campusconnect.sql
- campusconnect_test.sql
- storage/

## 5. Creating a Backup

Stop the backend servers before creating a backup.

Run the following command from the project root:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\backup.ps1
```

Enter the MySQL password when prompted.

The script exports both databases, copies uploaded
files and performs basic backup verification.

## 6. Database Recovery

Create a separate recovery database:

```sql
CREATE DATABASE campusconnect_restore_test
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
```

Restore the test database backup using MySQL CLI:

```sql
USE campusconnect_restore_test;
SOURCE D:/CampusConnect-Backups/TIMESTAMP/campusconnect_test.sql;
```

Replace TIMESTAMP with the actual backup directory.

Never restore over an existing production database
without verifying the backup and planning the recovery.

## 7. Recovery Verification

- Confirm SQL backup files are not empty.
- Verify that the restored database contains all tables.
- Compare original and restored record counts.
- Compare original and backed-up resume file counts.
- Verify database resume references against stored files.

## 8. Security

- Backup files are stored outside GitHub.
- Database passwords are entered interactively.
- Credentials are not hardcoded in backup scripts.
- SQL backups and student resumes must remain private.
- Access to backup directories should be restricted.

## 9. Current Limitations

- Backups are manually triggered.
- Backups are stored locally.
- Backup encryption is not implemented.
- Automated cloud backup is not implemented.
- Record counts do not guarantee complete data integrity.
- Full application disaster recovery is not yet verified.

## 10. Future Improvements

- Scheduled backups
- Encrypted backup storage
- Off-site backup copies
- Backup retention policies
- Automated recovery verification

