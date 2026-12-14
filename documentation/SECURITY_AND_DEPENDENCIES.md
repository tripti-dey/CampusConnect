# CampusConnect - Security and Dependency Management

## 1. Security Architecture

CampusConnect implements multiple layers of application security:

- JWT-based authentication
- Role-based access control
- bcrypt password hashing
- Backend input validation
- Helmet HTTP security headers
- CORS origin restrictions
- API rate limiting
- Request size restrictions
- Protected resume access
- Centralized error handling
- Request logging without query strings
- Database transaction-based business rules

## 2. Account Security

- Password reset tokens are stored as hashes.
- Password reset tokens have an expiration time.
- Used reset tokens cannot be reused.
- Password changes invalidate previous JWT versions.
- Imported students must change temporary passwords.
- Expired password reset records are periodically cleaned.

## 3. Dependency Security

The following dependency overrides were introduced:

| Dependency | Previous | Updated |
|---|---|---|
| Effect | 3.20.0 | 3.22.6 |
| Unzipper | 0.10.14 | 0.12.5 |
| UUID | 8.3.2 | 11.1.1 |

Prisma 7.10.1 and ExcelJS 4.4.0 were retained.

Breaking automatic dependency downgrades were avoided.

## 4. Audit Results

| Severity | Before | After |
|---|---|---|
| High | 5 | 0 |
| Moderate | 6 | 5 |
| Total production findings | 11 | 5 |

The full development audit reports seven moderate
findings, including two Nodemon-related entries.

## 5. Regression Testing

The developer confirmed the following tests:

- Homepage statistics
- Admin authentication
- CSV template download
- Excel template download
- CSV student import
- Excel student import
- Duplicate record rejection
- Invalid record rejection
- Mandatory temporary password change

Additional terminal tests passed for Excel generation,
reading, streaming and template formatting.

Prisma schema validation and development database
migration status checks also passed.

## 6. Remaining Dependency Risks

Glob remains an indirect dependency of ExcelJS.

Advisory: GHSA-c6wh-w8c3-cv3g

The remaining production audit findings relate to this
dependency chain.

Exploitability within CampusConnect has not been fully
established. The risk must be reviewed before public use.

Dependency overrides require continued compatibility
testing when packages are upgraded.

## 7. Production Security Requirements

- HTTPS communication
- Secure cloud database TLS connections
- Restricted production CORS origins
- Strong production JWT secret
- Environment-based credential management
- Private persistent resume storage
- Secure password recovery email delivery
- Protection against excessive XLSX decompression
- Fictional demonstration data for public deployment

## 8. Maintenance Commands

npm audit
npm audit --omit=dev
npm outdated

Avoid npm audit fix --force without reviewing the
proposed dependency changes.

## 9. Limitations

Passing dependency audits and regression tests does not
guarantee complete application security.

A formal penetration test and comprehensive security
assessment have not been performed.
