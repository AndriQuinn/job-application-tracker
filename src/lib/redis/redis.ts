import { Redis } from "@upstash/redis"

async function initRedis() {
    if (!process.env.UPSTASH_REDIS_REST_TOKEN || !process.env.UPSTASH_REDIS_REST_URL) {
        console.log("Redis env vars missing — Redis disabled")
        return null
    }

    try {
        const client = Redis.fromEnv()

        // Actively verify connectivity with a strict timeout, instead of waiting for a real request to find out
        await Promise.race([
            client.ping(), // a cheap command that forces an actual network round trip
            new Promise((_, reject) => setTimeout(() => reject(new Error("Redis ping timeout")), 800)) // 800ms cap
        ])

        return client
    } catch (err) {
        console.log("Redis failed to connect:", err)
        return null
    }
}

// initialize once, at module load
const redisPromise = initRedis()

export async function getRedis(): Promise<Redis | null> {
    return redisPromise
}