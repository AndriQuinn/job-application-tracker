import { getRedis } from "./redis"

type IdempotencyResult =
    | { blocked: true; response?: unknown }
    | { blocked: false }

const redis  = await getRedis()

export async function claimedIdempotencyKey(key: string, userId: string): Promise<IdempotencyResult> {

    if (!redis) {
        console.log('Idempotecy key checking is currently unavailabe - Redis failed to initialize')
        return { blocked: false }
    }

    const TTL_SECONDS = 300
    const redisKey = `idempotency-${userId}:${key}`

    try {
    
        const claimed = await redis.set(
            redisKey,
            JSON.stringify({ status: "processing"}), 
            { nx: true, ex: TTL_SECONDS }
        )

        if (!claimed) return { blocked: true, response: "Request already exist" }

        return { blocked: false }
    
    } catch(err) {
        console.log('Redis unavailable during idempotency check: ', err)
        return { blocked: false }
    }
}
