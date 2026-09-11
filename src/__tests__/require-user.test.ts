import { requireUser } from "@/lib/auth"
import { AppError } from "@/lib/errors"
import { SupabaseClient, User } from "@supabase/supabase-js"

describe("requireUser", () => {

    it("should return the user when authenticated", async () => {
        const mockUser = {
            id: "123",
            email: "test@example.com",
        } as User

        const mockSupabase = {
            auth: {
                getUser: jest.fn().mockResolvedValue({
                    data: {
                        user: mockUser
                    }
                })
            }
        } as unknown as SupabaseClient

        const result = await requireUser(mockSupabase)

        expect(result).toEqual(mockUser)
    })

    it("should throw AppError when user is not authenticated", async () => {
        const mockSupabase = {
            auth: {
                getUser: jest.fn().mockResolvedValue({
                    data: {
                        user: null
                    }
                })
            }
        } as unknown as SupabaseClient

        await expect(
            requireUser(mockSupabase)
        ).rejects.toThrow(AppError)
    })
})