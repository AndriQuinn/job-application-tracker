import { getRedis } from "./redis"

type RedisCache<T>  = {
    hit: boolean,
    body: T | null,
}

export async function checkRedisCache<T>(identifier: string): Promise<RedisCache<T>>  {

    const redis = await getRedis()


    if (!redis) {
        console.log('Redis check cache is currenlty unavailable - Failed to initaliaze Redis')
        return { hit: false, body: null }
    }

    try {
        const result = await redis.get<T>(identifier)
        
        if(result == null || result == undefined) return { hit: false, body: null }

        return { hit: true, body: result }

    } catch (err) {
        console.log("Error in checking redis cache: ", err)
        return { hit: false, body: null }
    }
}

export async function setRedisCache<T>(identifier: string, body: T, ttl: number = 300) {

    const redis = await getRedis()

    if (!redis) {
        console.log('Redis caching is currenlty unavailable - Failed to initaliaze Redis')
        return 
    }

    try {
        await redis.set(
           identifier,
           body,
           { ex: ttl }
        )
    } catch (err) { 
        console.log("Failed to cache item: ",err)
    }
}

export async function invalidateCache(identifier: string) {

    const redis = await getRedis()

    if (!redis) {
        console.log('Redis invalidation is currenlty unavailable - Failed to initaliaze Redis')
        return 
    }

    try {
        await redis.del(identifier)
    } catch (err) {
        console.log('Failed to invalidate cache', err)
    }
}
