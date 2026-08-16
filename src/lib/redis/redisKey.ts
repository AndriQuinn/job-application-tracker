
export const RedisKeys = {

    user: (userId: string) =>  `global:${userId}`,
    idempotency: (key: string) => `idempotency:${key}`,
    applicationCache: (userId: string,applicationId: string) => `user:${userId}:applications:${applicationId}`,
    recentApplicationsByUser: (userId: string) => `user:${userId}:recent-applications`,
    statsByUser: (userId: string) => `user:${userId}:dashboard-stat`,
    allApplicationsByStatus: (userId: string) => `user:${userId}:all-applications`,
    aiUsage: (userId: string) => `ai_usage:${userId}`,
    rateLimitAction: (action: string, userId: string) => `${action}:${userId}`,

} as const