import { getRedis } from "./redis"
import { Ratelimit } from "@upstash/ratelimit"

const redis = await getRedis()

export const userRateLimit = redis ? 
    new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(100, "1 m"),
        analytics: true,
    }) : null

export const actionRateLimit = redis ? 
    new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(25, "1 m"),
        analytics: true,
    }) : null

export const aiRateLimit = redis ? 
    new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(5, "1 m"),
        analytics: true,
    }) : null

export async function checkActionRateLimit(identifier: string) {

    if (!actionRateLimit) {
        console.log('Rate limiter unavailabe - Redis failed to initialize')
        return { error: null }
    }

    try {
        const { success } = await actionRateLimit.limit(identifier)

        if (!success) {
            return { error: "Too many requests" }
        }

        return { error: null }

    } catch (err) {
        console.log('Error in checking ratelimit', err)
        return { error: null }
    }
}

export async function checkUserRateLimit(identifier: string) {

    if (!userRateLimit) {
        console.log('Rate limiter unavailabe - Redis failed to initialize')
        return { error: null }
    }

    try {
        const { success } = await userRateLimit.limit(identifier)

        if (!success) {
            return { error: "Too many requests" }
        }

        return { error: null }

    } catch(err) {
        console.log('Error in checking ratelimit', err)
        return { error: null }
    }
}

export async function checkAIRateLimit(userId: string) {

    
    if (!aiRateLimit) {
        console.log('Rate limiter unavailabe - Redis failed to initialize')
        return { error: null }
    }

    try {
        const { success } = await aiRateLimit.limit(`ai_usage:${userId}`)

        if (!success) {
            return { error: "Too many requests" }
        }

        return { error: null }
    } catch(err) {
        console.log('Error in checking ratelimit',err)
        return { error: null }
    }
}
