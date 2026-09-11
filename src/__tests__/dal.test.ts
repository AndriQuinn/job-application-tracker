

/* eslint-disable @typescript-eslint/no-explicit-any */

jest.mock('@/lib/redis/redis', () => ({
    getRedis: jest.fn().mockResolvedValue(null),
}))
jest.mock('@/lib/redis/cache', () => ({
    checkRedisCache: jest.fn(),
    setRedisCache: jest.fn(),
    invalidateCache: jest.fn(), // include if cache.ts exports this too
}))
jest.mock('@/lib/redis/redis')
jest.mock('@/lib/redis/cache')
jest.mock('@/lib/auth')
jest.mock('@/lib/supabase/server')

jest.mock('@/lib/redis/redis', () => ({
    getRedis: jest.fn().mockResolvedValue(null),
}))
jest.mock('@/lib/redis/cache', () => ({
    checkRedisCache: jest.fn(),
    setRedisCache: jest.fn(),
}))
jest.mock('@/lib/auth')
jest.mock('@/lib/supabase/server')

import { requireUser } from '@/lib/auth'
import { checkRedisCache, setRedisCache } from '@/lib/redis/cache'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import type { User } from '@supabase/supabase-js'
import { getApplicationStats, getRecentApplication, getAllApplicationsByStatus, getApplicationInfo } from '@/lib/dal'
import { AppError } from '@/lib/errors'

const mockUser: User = {
    id: 'user-1',
    email: 'test@test.com',
    app_metadata: {},
    user_metadata: { full_name: 'John Doe' },
    aud: 'authenticated',
    created_at: '2024-01-01T00:00:00Z',
}

const mockAllTimeStats = { applied: 10, interview: 3, offer: 1, rejected: 4, total: 18 }
const mockWeeklyStats = { applied: 2, interview: 1, offer: 0, rejected: 0, total: 3 }
const emptyStats = { applied: 0, interview: 0, offer: 0, rejected: 0, total: 0 }
const mockApplication = { application_id: 'app-1', company: 'Acme', position: 'Engineer', status: 'applied' }

const mockApplications = [
    { application_id: '1', company: 'Acme', position: 'Engineer', status: 'applied' },
    { application_id: '2', company: 'Globex', position: 'Designer', status: 'interview' },
]

const mockRequireUser = requireUser as jest.MockedFunction<typeof requireUser>
const mockCheckRedisCache = checkRedisCache as jest.MockedFunction<typeof checkRedisCache>
const mockSetRedisCache = setRedisCache as jest.MockedFunction<typeof setRedisCache>
const mockCreateSupabaseServerClient = createSupabaseServerClient as jest.MockedFunction<typeof createSupabaseServerClient>

// helper to build a Supabase mock returning specific allTime/weekly rpc results, in call order
function buildSupabaseMock(
    allTimeResult: { data: unknown; error: unknown },
    weeklyResult: { data: unknown; error: unknown }
) {
    const rpc = jest.fn()
        .mockReturnValueOnce({ maybeSingle: jest.fn().mockResolvedValue(allTimeResult) })
        .mockReturnValueOnce({ maybeSingle: jest.fn().mockResolvedValue(weeklyResult) })
    return { rpc } as any
}

function buildSupabaseMock2(result: { data: unknown; error: unknown }) {
    return {
        rpc: jest.fn().mockReturnValue({
            eq: jest.fn().mockResolvedValue(result),
        }),
    } as any
}

function buildSupabaseMock3(result: { data: unknown; error: unknown }) {
    return {
        from: jest.fn().mockReturnValue({
            select: jest.fn().mockReturnValue({
                order: jest.fn().mockReturnValue({
                    eq: jest.fn().mockResolvedValue(result),
                }),
            }),
        }),
    } as any
}

function buildSupabaseMock4(result: { data: unknown; error: unknown }) {
    return {
        from: jest.fn().mockReturnValue({
            select: jest.fn().mockReturnValue({
                eq: jest.fn().mockReturnValue({
                    eq: jest.fn().mockReturnValue({
                        single: jest.fn().mockResolvedValue(result),
                    }),
                }),
            }),
        }),
    } as any
}

// ─────────────────────────────────────────────
// getApplicationStats
// ─────────────────────────────────────────────

describe('getApplicationStats', () => {
    beforeEach(() => {
        jest.clearAllMocks()
        mockRequireUser.mockResolvedValue(mockUser)
        mockSetRedisCache.mockResolvedValue(undefined)
    })

    it('returns cached data on a cache hit, without querying Supabase', async () => {
        const cached = { allTime: mockAllTimeStats, weekly: mockWeeklyStats }
        mockCheckRedisCache.mockResolvedValue({ hit: true, body: cached })
        
        const result = await getApplicationStats()
        
        expect(result).toEqual(cached)
    })

    it('queries Supabase and returns both stats on a cache miss', async () => {
        mockCheckRedisCache.mockResolvedValue({ hit: false, body: null })
        mockCreateSupabaseServerClient.mockResolvedValue(
            buildSupabaseMock({ data: mockAllTimeStats, error: null }, { data: mockWeeklyStats, error: null })
        )

        const result = await getApplicationStats()

        expect(result).toEqual({ allTime: mockAllTimeStats, weekly: mockWeeklyStats })
    })  

    it('caches the result on a successful cache miss', async () => {
        mockCheckRedisCache.mockResolvedValue({ hit: false, body: null })
        mockCreateSupabaseServerClient.mockResolvedValue(
            buildSupabaseMock({ data: mockAllTimeStats, error: null }, { data: mockWeeklyStats, error: null })
        )

        await getApplicationStats()

        expect(mockSetRedisCache).toHaveBeenCalledWith(
            expect.any(String),
            { allTime: mockAllTimeStats, weekly: mockWeeklyStats }
        )
    })

    it('throws when the all-time query fails', async () => {
        mockCheckRedisCache.mockResolvedValue({ hit: false, body: null })
        mockCreateSupabaseServerClient.mockResolvedValue(
            buildSupabaseMock({ data: null, error: { message: 'DB error' } }, { data: mockWeeklyStats, error: null })
        )

        await expect(getApplicationStats()).rejects.toThrow('Server error in getting application stats')
    })

    it('does NOT cache anything when the all-time query fails', async () => {
        mockCheckRedisCache.mockResolvedValue({ hit: false, body: null })
        mockCreateSupabaseServerClient.mockResolvedValue(
            buildSupabaseMock({ data: null, error: { message: 'DB error' } }, { data: mockWeeklyStats, error: null })
        )

        await expect(getApplicationStats()).rejects.toThrow()
        expect(mockSetRedisCache).not.toHaveBeenCalled()
    })

    it('falls back to empty weekly stats when only the weekly query fails, keeping allTime', async () => {
        mockCheckRedisCache.mockResolvedValue({ hit: false, body: null })
        mockCreateSupabaseServerClient.mockResolvedValue(
            buildSupabaseMock({ data: mockAllTimeStats, error: null }, { data: null, error: { message: 'DB error' } })
        )

        const result = await getApplicationStats()

        expect(result.allTime).toEqual(mockAllTimeStats)
        expect(result.weekly).toEqual(emptyStats)
    })

    it('does NOT cache anything when only the weekly query fails', async () => {
        mockCheckRedisCache.mockResolvedValue({ hit: false, body: null })
        mockCreateSupabaseServerClient.mockResolvedValue(
            buildSupabaseMock({ data: mockAllTimeStats, error: null }, { data: null, error: { message: 'DB error' } })
        )

        await getApplicationStats()

        expect(mockSetRedisCache).not.toHaveBeenCalled()
    })

    it('propagates an exception from requireUser (e.g. unauthenticated)', async () => {
        mockRequireUser.mockRejectedValue(new Error('unauthenticated'))

        await expect(getApplicationStats()).rejects.toThrow('unauthenticated')
    })
})

// ─────────────────────────────────────────────
// getRecentApplication
// ─────────────────────────────────────────────


describe('getRecentApplication', () => {
    beforeEach(() => {
        jest.clearAllMocks()
        mockRequireUser.mockResolvedValue(mockUser)
        mockSetRedisCache.mockResolvedValue(undefined)
    })
  
    it('returns cached data on a cache hit, without querying Supabase', async () => {
        mockCheckRedisCache.mockResolvedValue({ hit: true, body: mockApplications })

        const result = await getRecentApplication()

        expect(result).toEqual(mockApplications)
    })
  
    it('queries Supabase and returns the data on a cache miss', async () => {
        mockCheckRedisCache.mockResolvedValue({ hit: false, body: null })
        mockCreateSupabaseServerClient.mockResolvedValue(
          buildSupabaseMock2({ data: mockApplications, error: null })
        )

        const result = await getRecentApplication()

        expect(result).toEqual(mockApplications)
    })
  
    it('scopes the query to the current user_id', async () => {
        mockCheckRedisCache.mockResolvedValue({ hit: false, body: null })
        const eqSpy = jest.fn().mockResolvedValue({ data: mockApplications, error: null })
        mockCreateSupabaseServerClient.mockResolvedValue({
          rpc: jest.fn().mockReturnValue({ eq: eqSpy }),
        } as any)

        await getRecentApplication()

        expect(eqSpy).toHaveBeenCalledWith('user_id', mockUser.id)
    })
  
    it('caches the result on a successful cache miss', async () => {
        mockCheckRedisCache.mockResolvedValue({ hit: false, body: null })
        mockCreateSupabaseServerClient.mockResolvedValue(
          buildSupabaseMock2({ data: mockApplications, error: null })
        )

        await getRecentApplication()

        expect(mockSetRedisCache).toHaveBeenCalledWith(expect.any(String), mockApplications)
    })
  
    it('throws AppError when the Supabase query fails', async () => {
        mockCheckRedisCache.mockResolvedValue({ hit: false, body: null })
        mockCreateSupabaseServerClient.mockResolvedValue(
          buildSupabaseMock2({ data: null, error: { message: 'DB error' } })
        )

        await expect(getRecentApplication()).rejects.toBeInstanceOf(AppError)
        await expect(getRecentApplication()).rejects.toThrow('Something went wrong in getting recent applications')
    })
  
    it('does NOT cache anything when the query fails', async () => {
        mockCheckRedisCache.mockResolvedValue({ hit: false, body: null })
        mockCreateSupabaseServerClient.mockResolvedValue(
          buildSupabaseMock2({ data: null, error: { message: 'DB error' } })
        )

        await expect(getRecentApplication()).rejects.toThrow()
        expect(mockSetRedisCache).not.toHaveBeenCalled()
    })
  
    it('propagates an exception from requireUser (e.g. unauthenticated)', async () => {
        mockRequireUser.mockRejectedValue(new Error('unauthenticated'))

        await expect(getRecentApplication()).rejects.toThrow('unauthenticated')
    })
})

// ─────────────────────────────────────────────
// getAllApplicationByStatus
// ─────────────────────────────────────────────

describe('getAllApplicationsByStatus', () => {
    beforeEach(() => {
        jest.clearAllMocks()
        mockRequireUser.mockResolvedValue(mockUser)
        mockSetRedisCache.mockResolvedValue(undefined)
    })

    it('returns cached data on a cache hit, without querying Supabase', async () => {
        const cached = { applied: [], interview: [], offer: [], rejected: [] }
        mockCheckRedisCache.mockResolvedValue({ hit: true, body: cached })

        const result = await getAllApplicationsByStatus()

        expect(result).toEqual(cached)
    })

    it('correctly groups a mix of applications by status', async () => {
        mockCheckRedisCache.mockResolvedValue({ hit: false, body: null })
        const mixedApplications = [
            { application_id: '1', status: 'applied', company: 'A' },
            { application_id: '2', status: 'interview', company: 'B' },
            { application_id: '3', status: 'applied', company: 'C' },
            { application_id: '4', status: 'offer', company: 'D' },
            { application_id: '5', status: 'rejected', company: 'E' },
        ]

        mockCreateSupabaseServerClient.mockResolvedValue(
            buildSupabaseMock3({ data: mixedApplications, error: null })
        )

        const result = await getAllApplicationsByStatus()

        expect(result.applied).toHaveLength(2)
        expect(result.applied.map(a => a.application_id)).toEqual(['1', '3'])
        expect(result.interview).toHaveLength(1)
        expect(result.offer).toHaveLength(1)
        expect(result.rejected).toHaveLength(1)
    })

    it('returns all-empty groups when the user has zero applications', async () => {
        mockCheckRedisCache.mockResolvedValue({ hit: false, body: null })
        mockCreateSupabaseServerClient.mockResolvedValue(
            buildSupabaseMock3({ data: [], error: null })
        )

        const result = await getAllApplicationsByStatus()

        expect(result).toEqual({ applied: [], interview: [], offer: [], rejected: [] })
    })

    it('treats a null data response the same as an empty array', async () => {
        mockCheckRedisCache.mockResolvedValue({ hit: false, body: null })
        mockCreateSupabaseServerClient.mockResolvedValue(
            buildSupabaseMock3({ data: null, error: null })
        )

        const result = await getAllApplicationsByStatus()

        expect(result).toEqual({ applied: [], interview: [], offer: [], rejected: [] })
    })

    it('scopes the query to the current user_id', async () => {
        mockCheckRedisCache.mockResolvedValue({ hit: false, body: null })
        const eqSpy = jest.fn().mockResolvedValue({ data: [], error: null })
        mockCreateSupabaseServerClient.mockResolvedValue({
            from: jest.fn().mockReturnValue({
                select: jest.fn().mockReturnValue({
                    order: jest.fn().mockReturnValue({ eq: eqSpy }),
                }),
            }),
        } as any)

        await getAllApplicationsByStatus()

        expect(eqSpy).toHaveBeenCalledWith('user_id', mockUser.id)
    })

    it('caches the grouped result on a successful cache miss', async () => {
        mockCheckRedisCache.mockResolvedValue({ hit: false, body: null })
        mockCreateSupabaseServerClient.mockResolvedValue(
            buildSupabaseMock3({ data: [{ application_id: '1', status: 'applied' }], error: null })
        )

        await getAllApplicationsByStatus()

        expect(mockSetRedisCache).toHaveBeenCalledWith(
            expect.any(String),
            expect.objectContaining({ applied: expect.any(Array) })
        )
    })

    it('throws AppError when the Supabase query fails', async () => {
        mockCheckRedisCache.mockResolvedValue({ hit: false, body: null })
        mockCreateSupabaseServerClient.mockResolvedValue(
            buildSupabaseMock3({ data: null, error: { message: 'DB error' } })
        )

        await expect(getAllApplicationsByStatus()).rejects.toBeInstanceOf(AppError)
    })

    it('does NOT cache anything when the query fails', async () => {
        mockCheckRedisCache.mockResolvedValue({ hit: false, body: null })
        mockCreateSupabaseServerClient.mockResolvedValue(
            buildSupabaseMock3({ data: null, error: { message: 'DB error' } })
        )

        await expect(getAllApplicationsByStatus()).rejects.toThrow()
        expect(mockSetRedisCache).not.toHaveBeenCalled()
    })

    it('propagates an exception from requireUser (e.g. unauthenticated)', async () => {
        mockRequireUser.mockRejectedValue(new Error('unauthenticated'))

        await expect(getAllApplicationsByStatus()).rejects.toThrow('unauthenticated')
    })
})

// ─────────────────────────────────────────────
// getApplicationInfo
// ─────────────────────────────────────────────

describe('getApplicationInfo', () => {
    beforeEach(() => {
        jest.clearAllMocks()
        mockRequireUser.mockResolvedValue(mockUser)
        mockSetRedisCache.mockResolvedValue(undefined)
    })

    it('returns cached data on a cache hit, without querying Supabase', async () => {
        mockCheckRedisCache.mockResolvedValue({ hit: true, body: mockApplication })

        const result = await getApplicationInfo('app-1')

        expect(result).toEqual(mockApplication)
    })

    it('queries Supabase and returns the application on a cache miss', async () => {
        mockCheckRedisCache.mockResolvedValue({ hit: false, body: null })
        mockCreateSupabaseServerClient.mockResolvedValue(
            buildSupabaseMock4({ data: mockApplication, error: null })
        )

        const result = await getApplicationInfo('app-1')

        expect(result).toEqual(mockApplication)
    })

    it('scopes the query to both application_id and user_id', async () => {
        mockCheckRedisCache.mockResolvedValue({ hit: false, body: null })
        const singleSpy = jest.fn().mockResolvedValue({ data: mockApplication, error: null })
        const secondEqSpy = jest.fn().mockReturnValue({ single: singleSpy })
        const firstEqSpy = jest.fn().mockReturnValue({ eq: secondEqSpy })
        mockCreateSupabaseServerClient.mockResolvedValue({
            from: jest.fn().mockReturnValue({
                select: jest.fn().mockReturnValue({ eq: firstEqSpy }),
            }),
        } as any)

        await getApplicationInfo('app-1')

        expect(firstEqSpy).toHaveBeenCalledWith('application_id', 'app-1')
        expect(secondEqSpy).toHaveBeenCalledWith('user_id', mockUser.id)
    })

    it('caches the result on a successful cache miss', async () => {
        mockCheckRedisCache.mockResolvedValue({ hit: false, body: null })
        mockCreateSupabaseServerClient.mockResolvedValue(
            buildSupabaseMock4({ data: mockApplication, error: null })
        )

        await getApplicationInfo('app-1')

        expect(mockSetRedisCache).toHaveBeenCalledWith(expect.any(String), mockApplication)
    })

    it('throws AppError when the application does not exist (e.g. .single() finds 0 rows)', async () => {
        mockCheckRedisCache.mockResolvedValue({ hit: false, body: null })
        mockCreateSupabaseServerClient.mockResolvedValue(
            buildSupabaseMock4({ data: null, error: { message: 'No rows found', code: 'PGRST116' } })
        )

        await expect(getApplicationInfo('nonexistent-id')).rejects.toBeInstanceOf(AppError)
    })

    it('throws AppError when the Supabase query fails for other reasons', async () => {
        mockCheckRedisCache.mockResolvedValue({ hit: false, body: null })
        mockCreateSupabaseServerClient.mockResolvedValue(
            buildSupabaseMock4({ data: null, error: { message: 'DB error' } })
        )

        await expect(getApplicationInfo('app-1')).rejects.toThrow('Something went wrong in getting application info')
    })

    it('does NOT cache anything when the query fails', async () => {
        mockCheckRedisCache.mockResolvedValue({ hit: false, body: null })
        mockCreateSupabaseServerClient.mockResolvedValue(
            buildSupabaseMock4({ data: null, error: { message: 'DB error' } })
        )

        await expect(getApplicationInfo('app-1')).rejects.toThrow()
        expect(mockSetRedisCache).not.toHaveBeenCalled()
    })

    it('propagates an exception from requireUser (e.g. unauthenticated)', async () => {
        mockRequireUser.mockRejectedValue(new Error('unauthenticated'))

        await expect(getApplicationInfo('app-1')).rejects.toThrow('unauthenticated')
    })
})
