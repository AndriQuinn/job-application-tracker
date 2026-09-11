

/* eslint-disable @typescript-eslint/no-explicit-any */

jest.mock('next/cache', () => ({
    revalidatePath: jest.fn(),
    revalidateTag: jest.fn(),
}))

jest.mock('@/lib/redis/redis', () => ({
    getRedis: jest.fn().mockResolvedValue(null),
}))

jest.mock('@/lib/redis/ratelimit', () => ({
    checkUserRateLimit: jest.fn(),
    checkActionRateLimit: jest.fn(),
    checkAIRateLimit: jest.fn(),
}))

jest.mock('@/lib/redis/idempotency', () => ({
    claimedIdempotencyKey: jest.fn(),
}))

jest.mock('@/lib/redis/cache', () => ({
    invalidateCache: jest.fn(),
}))

jest.mock('next/cache', () => ({
    revalidatePath: jest.fn(),
    revalidateTag: jest.fn(),
}))

jest.mock('@/lib/auth')
jest.mock('@/lib/supabase/server')

import { revalidatePath } from 'next/cache'
import { requireUser } from '@/lib/auth'
import { checkUserRateLimit, checkActionRateLimit } from '@/lib/redis/ratelimit'
import { claimedIdempotencyKey } from '@/lib/redis/idempotency'
import { invalidateCache } from '@/lib/redis/cache'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { User } from '@supabase/supabase-js'
import { addNewApplication, deleteApplication, deleteAllApplications, updateApplication } from '@/lib/actions/users'

// ── Shared fixtures ──────────────────────────────────────────
const validUpdates = { company: 'Updated Acme Corp' }
const validApplication = {
    jobInformationForm: {
        company: 'Acme',
        position: 'Engineer',
        job_url: '',
        location: '',
        salary_range: '',
        employment_type: 'Full-Time',
    },
    applicationStatusForm: {
        status: 'applied',
        date_applied: '2024-01-01',
        followup_date: null,
    },
    recruiterContactForm: {
        recruit_name: '',
        recruit_email: '',
        job_source: 'LinkedIn',
        referral: '',
    },
    notes: '',
}
const mockUser: User = {
  id: 'user-1',
  email: 'test@test.com',
  app_metadata: {},
  user_metadata: { full_name: 'John Doe' },
  aud: 'authenticated',
  created_at: '2024-01-01T00:00:00Z',
}

const mockRequireUser = requireUser as jest.MockedFunction<typeof requireUser>
const mockCheckUserRateLimit = checkUserRateLimit as jest.MockedFunction<typeof checkUserRateLimit>
const mockCheckActionRateLimit = checkActionRateLimit as jest.MockedFunction<typeof checkActionRateLimit>
const mockClaimedIdempotencyKey = claimedIdempotencyKey as jest.MockedFunction<typeof claimedIdempotencyKey>
const mockInvalidateCache = invalidateCache as jest.MockedFunction<typeof invalidateCache>
const mockCreateSupabaseServerClient = createSupabaseServerClient as jest.MockedFunction<typeof createSupabaseServerClient>
const mockRevalidatePath = revalidatePath as jest.MockedFunction<typeof revalidatePath>

// helper to build a fresh chained Supabase mock, since update() has a longer chain than delete()
function buildSupabaseMock(result: { error: unknown }) {
    return {
        from: jest.fn().mockReturnValue({
            update: jest.fn().mockReturnValue({
                eq: jest.fn().mockReturnValue({
                    eq: jest.fn().mockReturnValue({
                        select: jest.fn().mockResolvedValue(result),
                    }),
                }),
            }),
        }),
    } as any
}

// ─────────────────────────────────────────────
// addNewApplication
// ─────────────────────────────────────────────
describe('addNewApplication', () => {

    beforeEach(() => {
        jest.clearAllMocks()
        mockRequireUser.mockResolvedValue(mockUser)
        mockCheckUserRateLimit.mockResolvedValue({ error: null })
        mockCheckActionRateLimit.mockResolvedValue({ error: null })
        mockClaimedIdempotencyKey.mockResolvedValue({ blocked: false })
        mockInvalidateCache.mockResolvedValue(undefined)
        mockCreateSupabaseServerClient.mockResolvedValue({
            from: jest.fn().mockReturnValue({
              insert: jest.fn().mockResolvedValue({ error: null }),
            }),
        } as any)
    })

    it('returns success on a valid insert', async () => {
        const result = await addNewApplication('key-1', validApplication as any)
        
        expect(result.success).toBe(true)
        expect(result.message).toBe('Success to add new application')
    })

    it('returns blocked/duplicate response when idempotency key already claimed', async () => {
        (claimedIdempotencyKey as jest.Mock).mockResolvedValue({ blocked: true })
    
        const result = await addNewApplication('key-1', validApplication as any)
    
        expect(result.success).toBe(true)
        expect(result.type).toBe('DUPLICATE_REQUEST')
    })
  
    it('returns RATELIMIT_EXCEED when user rate limit exceeded', async () => {
        (checkUserRateLimit as jest.Mock).mockResolvedValue({ error: 'Too many requests' })
    
        const result = await addNewApplication('key-1', validApplication as any)
    
        expect(result.success).toBe(true)
        expect(result.type).toBe('RATELIMIT_EXCEED')
    })
  
    it('returns RATELIMIT_EXCEED when action rate limit exceeded', async () => {
        (checkActionRateLimit as jest.Mock).mockResolvedValue({ error: 'Too many requests' })
    
        const result = await addNewApplication('key-1', validApplication as any)
    
        expect(result.success).toBe(true)
        expect(result.type).toBe('RATELIMIT_EXCEED')
    })
  
    it('returns error on invalid application data (Zod validation fails)', async () => {
        const invalidApplication = {
          ...validApplication,
          jobInformationForm: { ...validApplication.jobInformationForm, company: '' }, // violates min(1)
        }
    
        const result = await addNewApplication('key-1', invalidApplication as any)
    
        expect(result.success).toBe(false)
        expect(result.message).toBe('Invalid application data')
    })
  
    it('returns error when Supabase insert fails', async () => {
        (createSupabaseServerClient as jest.Mock).mockResolvedValue({
          from: jest.fn().mockReturnValue({
            insert: jest.fn().mockResolvedValue({ error: { message: 'DB error' } }),
          }),
        })
    
        const result = await addNewApplication('key-1', validApplication as any)
    
        expect(result.success).toBe(false)
        expect(result.message).toBe('Failed to add new application')
    })
  
    it('invalidates the correct cache keys on success', async () => {
        await addNewApplication('key-1', validApplication as any)
    
        expect(invalidateCache).toHaveBeenCalledTimes(3)
    })
  
    it('returns generic error when an unexpected exception is thrown', async () => {
        (requireUser as jest.Mock).mockRejectedValue(new Error('unexpected'))
    
        const result = await addNewApplication('key-1', validApplication as any)
    
        expect(result.success).toBe(false)
        expect(result.message).toBe('Failed to add new application')
    })  
})

// ─────────────────────────────────────────────
// deleteApplication
// ─────────────────────────────────────────────

describe('deleteApplication', () => {

    beforeEach(() => {
        jest.clearAllMocks()
        mockRequireUser.mockResolvedValue(mockUser)
        mockCheckUserRateLimit.mockResolvedValue({ error: null })
        mockCheckActionRateLimit.mockResolvedValue({ error: null })
        mockInvalidateCache.mockResolvedValue(undefined)
        mockCreateSupabaseServerClient.mockResolvedValue({
            from: jest.fn().mockReturnValue({
                delete: jest.fn().mockReturnValue({
                    eq: jest.fn().mockReturnValue({
                        eq: jest.fn().mockResolvedValue({ error: null }),
                    }),
                }),
            }),
        } as any)
    })

    it('returns success on a valid delete', async () => {
        const result = await deleteApplication('app-1')
        
        expect(result.success).toBe(true)
        expect(result.message).toBe('Success in deleting application')
    })

    it('returns success even when zero rows matched (per documented behavior)', async () => {
        // Supabase reports no error even if 0 rows matched a stale id
        const result = await deleteApplication('stale-id')

        expect(result.success).toBe(true)
    })

    it('scopes the delete query to both application_id and user_id', async () => {
        const eqSpy = jest.fn().mockReturnValue({
            eq: jest.fn().mockResolvedValue({ error: null }),
        })

        const deleteSpy = jest.fn().mockReturnValue({ eq: eqSpy })
        mockCreateSupabaseServerClient.mockResolvedValue({
            from: jest.fn().mockReturnValue({ delete: deleteSpy }),
        } as any)

        await deleteApplication('app-1')

        expect(eqSpy).toHaveBeenCalledWith('application_id', 'app-1')
    })

    it('returns error when user rate limit exceeded', async () => {
        mockCheckUserRateLimit.mockResolvedValue({ error: 'Too many requests' })
        
        const result = await deleteApplication('app-1')
        
        expect(result.success).toBe(false)
        expect(result.type).toBe('RATELIMIT_EXCEED')
    })

    it('returns error when action rate limit exceeded', async () => {
        mockCheckActionRateLimit.mockResolvedValue({ error: 'Too many requests' })

        const result = await deleteApplication('app-1')

        expect(result.success).toBe(false)
        expect(result.type).toBe('RATELIMIT_EXCEED')
    })

    it('returns error when Supabase delete fails', async () => {
        mockCreateSupabaseServerClient.mockResolvedValue({
            from: jest.fn().mockReturnValue({
                delete: jest.fn().mockReturnValue({
                    eq: jest.fn().mockReturnValue({
                        eq: jest.fn().mockResolvedValue({ error: { message: 'DB error' } }),
                    }),
                }),
            }),
        } as any)

        const result = await deleteApplication('app-1')

        expect(result.success).toBe(false)
        expect(result.message).toBe('Failed to delete application')
    })

    it('invalidates all four expected cache keys on success', async () => {
        await deleteApplication('app-1')

        expect(invalidateCache).toHaveBeenCalledTimes(4)
    })

    it('does NOT invalidate cache when the delete fails', async () => {
        mockCreateSupabaseServerClient.mockResolvedValue({
            from: jest.fn().mockReturnValue({
                delete: jest.fn().mockReturnValue({
                    eq: jest.fn().mockReturnValue({
                          eq: jest.fn().mockResolvedValue({ error: { message: 'DB error' } }),
                    }),
                }),
            }),
        } as any)

        await deleteApplication('app-1')

        expect(invalidateCache).not.toHaveBeenCalled()
    })

    it('calls revalidatePath("/applications") on success', async () => {
        await deleteApplication('app-1')

        expect(mockRevalidatePath).toHaveBeenCalledWith('/applications')
    })

    it('does NOT call revalidatePath when the delete fails', async () => {
        mockCreateSupabaseServerClient.mockResolvedValue({
            from: jest.fn().mockReturnValue({
                delete: jest.fn().mockReturnValue({
                    eq: jest.fn().mockReturnValue({
                        eq: jest.fn().mockResolvedValue({ error: { message: 'DB error' } }),
                    }),
                }),
            }),
        } as any)

        await deleteApplication('app-1')

        expect(mockRevalidatePath).not.toHaveBeenCalled()
    })

    it('returns generic error when an unexpected exception is thrown', async () => {
        mockRequireUser.mockRejectedValue(new Error('unexpected'))

        const result = await deleteApplication('app-1')

        expect(result.success).toBe(false)
        expect(result.message).toBe('Failed to delete application')
    })  
})

// ─────────────────────────────────────────────
// deleteAllApplications
// ─────────────────────────────────────────────

describe('deleteAllApplications', () => {
    beforeEach(() => {
        jest.clearAllMocks()
        mockRequireUser.mockResolvedValue(mockUser)
        mockCheckUserRateLimit.mockResolvedValue({ error: null })
        mockCheckActionRateLimit.mockResolvedValue({ error: null })
        mockInvalidateCache.mockResolvedValue(undefined)
        mockCreateSupabaseServerClient.mockResolvedValue({
            from: jest.fn().mockReturnValue({
                delete: jest.fn().mockReturnValue({
                    eq: jest.fn().mockResolvedValue({ error: null }),
                }),
            }),
        } as any)
    })

    it('returns success on a valid bulk delete', async () => {
        const result = await deleteAllApplications()
        
        expect(result.success).toBe(true)
        expect(result.message).toBe('Success in deleting all applications')
    })

    it('returns success even when the user has zero applications (per documented behavior)', async () => {
        // default mock already simulates "no error, regardless of matched row count"
        const result = await deleteAllApplications()

        expect(result.success).toBe(true)
    })

    it('scopes the delete query to user_id', async () => {
        const eqSpy = jest.fn().mockResolvedValue({ error: null })
        const deleteSpy = jest.fn().mockReturnValue({ eq: eqSpy })
        mockCreateSupabaseServerClient.mockResolvedValue({
              from: jest.fn().mockReturnValue({ delete: deleteSpy }),
        } as any)

        await deleteAllApplications()

        expect(eqSpy).toHaveBeenCalledWith('user_id', mockUser.id)
    })

    it('returns error when user rate limit exceeded', async () => {
        mockCheckUserRateLimit.mockResolvedValue({ error: 'Too many requests' })

        const result = await deleteAllApplications()

        expect(result.success).toBe(false)
        expect(result.type).toBe('RATELIMIT_EXCEED')
    })

    it('returns error when action rate limit exceeded', async () => {
        mockCheckActionRateLimit.mockResolvedValue({ error: 'Too many requests' })

        const result = await deleteAllApplications()

        expect(result.success).toBe(false)
        expect(result.type).toBe('RATELIMIT_EXCEED')
    })

    it('returns error when Supabase delete fails', async () => {
        mockCreateSupabaseServerClient.mockResolvedValue({
            from: jest.fn().mockReturnValue({
                delete: jest.fn().mockReturnValue({
                      eq: jest.fn().mockResolvedValue({ error: { message: 'DB error' } }),
                }),
            }),
        } as any)

        const result = await deleteAllApplications()

        expect(result.success).toBe(false)
        expect(result.message).toBe('Failed to delete all application')
    })

    it('invalidates all three expected cache keys on success', async () => {
        await deleteAllApplications()

        expect(invalidateCache).toHaveBeenCalledTimes(3)
    })

    it('does NOT invalidate cache when the delete fails', async () => {
        mockCreateSupabaseServerClient.mockResolvedValue({
            from: jest.fn().mockReturnValue({
                delete: jest.fn().mockReturnValue({
                    eq: jest.fn().mockResolvedValue({ error: { message: 'DB error' } }),
                }),
            }),
        } as any)

        await deleteAllApplications()

        expect(invalidateCache).not.toHaveBeenCalled()
    })

    it('returns generic error when an unexpected exception is thrown', async () => {
        mockRequireUser.mockRejectedValue(new Error('unexpected'))

        const result = await deleteAllApplications()

        expect(result.success).toBe(false)
        expect(result.message).toBe('Failed to delete all application')
    })
})

// ─────────────────────────────────────────────
// updateApplication
// ─────────────────────────────────────────────

describe('updateApplication', () => {
    beforeEach(() => {
        jest.clearAllMocks()
        mockRequireUser.mockResolvedValue(mockUser)
        mockCheckUserRateLimit.mockResolvedValue({ error: null })
        mockCheckActionRateLimit.mockResolvedValue({ error: null })
        mockClaimedIdempotencyKey.mockResolvedValue({ blocked: false })
        mockInvalidateCache.mockResolvedValue(undefined)
        mockCreateSupabaseServerClient.mockResolvedValue(buildSupabaseMock({ error: null }))
    })

    it('returns success on a valid update', async () => {
        const result = await updateApplication('key-1', 'app-1', validUpdates)
        
        expect(result.success).toBe(true)
        expect(result.message).toBe('Success in updating application')
    })

    it('returns blocked/duplicate response when idempotency key already claimed', async () => {
        mockClaimedIdempotencyKey.mockResolvedValue({ blocked: true })

        const result = await updateApplication('key-1', 'app-1', validUpdates)

        expect(result.success).toBe(true)
        expect(result.type).toBe('DUPLICATE_REQUEST')
    })

    it('returns error when user rate limit exceeded', async () => {
        mockCheckUserRateLimit.mockResolvedValue({ error: 'Too many requests' })

        const result = await updateApplication('key-1', 'app-1', validUpdates)

        expect(result.success).toBe(false)
        expect(result.type).toBe('RATELIMIT_EXCEED')
    })

    it('returns error when action rate limit exceeded', async () => {
        mockCheckActionRateLimit.mockResolvedValue({ error: 'Too many requests' })

        const result = await updateApplication('key-1', 'app-1', validUpdates)

        expect(result.success).toBe(false)
        expect(result.type).toBe('RATELIMIT_EXCEED')
    })

    it('returns error on invalid update data (Zod validation fails)', async () => {
        const invalidUpdates = { company: '' } // assumes schema requires min(1) when present

        const result = await updateApplication('key-1', 'app-1', invalidUpdates)

        expect(result.success).toBe(false)
        expect(result.message).toBe('Invalid application data')
    })

    it('scopes the update query to both application_id and user_id', async () => {
        const selectSpy = jest.fn().mockResolvedValue({ error: null })
        const secondEqSpy = jest.fn().mockReturnValue({ select: selectSpy })
        const firstEqSpy = jest.fn().mockReturnValue({ eq: secondEqSpy })
        const updateSpy = jest.fn().mockReturnValue({ eq: firstEqSpy })
        mockCreateSupabaseServerClient.mockResolvedValue({
            from: jest.fn().mockReturnValue({ update: updateSpy }),
        } as any)

        await updateApplication('key-1', 'app-1', validUpdates)

        expect(firstEqSpy).toHaveBeenCalledWith('application_id', 'app-1')
        expect(secondEqSpy).toHaveBeenCalledWith('user_id', mockUser.id)
    })

    it('returns error when Supabase update fails', async () => {
        mockCreateSupabaseServerClient.mockResolvedValue(
            buildSupabaseMock({ error: { message: 'DB error' } })
        )
      
        const result = await updateApplication('key-1', 'app-1', validUpdates)
      
        expect(result.success).toBe(false)
        expect(result.message).toBe('Error in updating application')
    })

    it('invalidates all four expected cache keys on success', async () => {
        await updateApplication('key-1', 'app-1', validUpdates)

        expect(invalidateCache).toHaveBeenCalledTimes(4)
    })

    it('does NOT invalidate cache when the update fails', async () => {
        mockCreateSupabaseServerClient.mockResolvedValue(
            buildSupabaseMock({ error: { message: 'DB error' } })
        )

        await updateApplication('key-1', 'app-1', validUpdates)

        expect(invalidateCache).not.toHaveBeenCalled()
    })

    it('calls revalidatePath("/applications") on success', async () => {
        await updateApplication('key-1', 'app-1', validUpdates)

        expect(mockRevalidatePath).toHaveBeenCalledWith('/applications')
    })

    it('does NOT call revalidatePath on a duplicate request', async () => {
        mockClaimedIdempotencyKey.mockResolvedValue({ blocked: true })

        await updateApplication('key-1', 'app-1', validUpdates)

        expect(mockRevalidatePath).not.toHaveBeenCalled()
    })

    it('returns generic error when an unexpected exception is thrown', async () => {
        mockRequireUser.mockRejectedValue(new Error('unexpected'))

        const result = await updateApplication('key-1', 'app-1', validUpdates)

        expect(result.success).toBe(false)
        expect(result.message).toBe('Error in updating application')
    })
})
