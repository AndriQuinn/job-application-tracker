
import { describe, it, expect } from '@jest/globals'
import { formatDateStamp, formatDateDisplay } from '@/lib/utils/formatDate'
import { getInitials } from '@/lib/utils/formatString'
import { normalizeProfileInfo } from '@/lib/utils/helper'
import { User } from '@supabase/supabase-js'
import { successResponse, errorResponse, successActionResponse, errorActionResponse } from "@/lib/utils/response"

function buildUser(overrides: Partial<User> = {}): User {
    return {
        id: 'user-123',
        email: 'test@example.com',
        user_metadata: {},
        // ... minimal required User fields, cast as needed
        ...overrides,
    } as User
}

// '@/lib/utils/formatDate'
describe('formatDateStamp', () => { 

    it('returns yyyy-mm-dd format', () => {  
        const result = formatDateStamp('2024-01-15T10:30:00Z')
        expect(result).toBe('2024-01-15')  
    })
  
    it('returns empty string for null input', () => {
        expect(formatDateStamp(null)).toBe('')
    })

    it('return empty string for empty string input', () => {
        expect(formatDateStamp('')).toBe('')
    })

})

describe('formatDateDisplay', () => {

    it('returns month day format', () => {
        const result = formatDateDisplay('2024-01-15T10:30:00Z')
        expect(result).toBe("Jan 15")
    })

    it('returns N/A for null input', () => {
        expect(formatDateDisplay(null)).toBe('N/A')
    })

    it('returns N/A for empty string input', () => {
        expect(formatDateDisplay('')).toBe('N/A')
    })

})

// '@/lib/utils/formatString'
describe('getInitials', () => {

    it('returns initals for one word input', () => {
        expect(getInitials("Google")).toBe('GO')
    })

    it('returns initals for two word input', () => {
        expect(getInitials("Kuro Games")).toBe('KG')
    })

    it('returns initals for three or more words input', () => {
        expect(getInitials("Jolibee Food Corporations")).toBe('JFC')
    })

    it('returns empty string for null input', () => {
        expect(getInitials(null)).toBe('N/A')
    })

    it('returns empty string for undefined input', () => {
        expect(getInitials(undefined)).toBe('N/A')
    })

})

// '@/lib/utils/helper'
describe('normalizeProfileInfo', () => {

    it('returns undefined when user is undefined', () => {
        expect(normalizeProfileInfo(undefined)).toBeUndefined()
    })
  
    it('uses full_name when present', () => {
        const user = buildUser({ user_metadata: { full_name: 'Jane Doe' } })
      expect(normalizeProfileInfo(user)?.name).toBe('Jane Doe')
    })
  
    it('falls back to user_name when full_name is missing', () => {
        const user = buildUser({ user_metadata: { user_name: 'janedoe' } })
      expect(normalizeProfileInfo(user)?.name).toBe('janedoe')
    })
  
    it('falls back to "John Doe" when neither full_name nor user_name exist', () => {
        const user = buildUser({ user_metadata: {} })
      expect(normalizeProfileInfo(user)?.name).toBe('John Doe')
    })
  
    it('falls back to "hidden" when email is missing', () => {
        const user = buildUser({ email: undefined })
      expect(normalizeProfileInfo(user)?.email).toBe('hidden')
    })
  
    it('correctly maps user id', () => {
        const user = buildUser({ id: 'abc-123' })
      expect(normalizeProfileInfo(user)?.user_id).toBe('abc-123')
    })

})

// '@/lib/utils/response'
describe('successResponse', () => {

    it('returns ok: true with default status 200', () => {
        const result = successResponse('some content')
        expect(result).toEqual({ ok: true, status: 200, content: 'some content', message: 'Success', type: undefined })
    })
  
    it('accepts a custom status and type', () => {
        const result = successResponse('content', 201, 'CREATED')
        expect(result.status).toBe(201)
        expect(result.type).toBe('CREATED')
    })

})

describe('errorResponse', () => {

    it('returns ok: false with default status 500', () => {
        const result = errorResponse('Something broke')
        expect(result).toEqual({ ok: false, status: 500, content: '', message: 'Something broke', type: undefined })
    })

})

describe('successActionResponse', () => {

    it('returns success: true, passing through params', () => {
        const result = successActionResponse<string>({ message: 'Saved', content: 'data', type: 'OK' })
        expect(result).toEqual({ success: true, message: 'Saved', content: 'data', type: 'OK' })
    })

})

describe('errorActionResponse', () => {

    it('returns success: false, passing through params', () => {
        const result = errorActionResponse<string>({ message: 'Failed', type: 'ERROR' })
        expect(result).toEqual({ success: false, message: 'Failed', type: 'ERROR' })
    })

})
