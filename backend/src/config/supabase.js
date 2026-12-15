import "dotenv/config";
import { createClient } from "@supabase/supabase-js";

const databaseUrl = new URL(process.env.DATABASE_URL);

export const useCloudStorage =
    databaseUrl.hostname.endsWith(".tidbcloud.com") ||
    process.env.NODE_ENV === "production";

let supabase = null;

export const resumeBucket =
    process.env.SUPABASE_BUCKET || "resumes";

if (useCloudStorage) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SECRET_KEY;

    if (!url || !key) {
        throw new Error(
            "Supabase storage configuration is missing"
        );
    }

    supabase = createClient(url, key, {
        auth: {
            persistSession: false,
            autoRefreshToken: false,
            detectSessionInUrl: false
        }
    });
}

export default supabase;
