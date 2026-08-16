import { Redis } from "@upstash/redis"

let redis: Redis | null 

try {
    redis = Redis.fromEnv()
} catch(err) {
    console.log('Failed to initialize Redis', err)
    redis = null
}


export { redis }