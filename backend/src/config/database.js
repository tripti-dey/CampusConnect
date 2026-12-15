import "dotenv/config";
import fs from "node:fs";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client.ts";

const databaseUrl = new URL(process.env.DATABASE_URL);

const isCloudDatabase =
    databaseUrl.hostname.endsWith(".tidbcloud.com");

const adapter = new PrismaMariaDb({
    host: databaseUrl.hostname,

    port: Number(databaseUrl.port || 3306),

    user: decodeURIComponent(databaseUrl.username),

    password: decodeURIComponent(databaseUrl.password),

    database: decodeURIComponent(
        databaseUrl.pathname.slice(1)
    ),

    connectionLimit: 5,

    ...(isCloudDatabase
        ? {
            ssl: {
                rejectUnauthorized: true,

                ...(process.env.DB_CA_PATH
                    ? {
                        ca: fs.readFileSync(
                            process.env.DB_CA_PATH,
                            "utf8"
                        )
                    }
                    : {})
            }
        }
        : {
            allowPublicKeyRetrieval: true
        })
});

const prisma = new PrismaClient({ adapter });

export default prisma;