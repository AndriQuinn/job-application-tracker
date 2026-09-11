import type { ApiResponse } from "@/types"
import { ServerActionResponse } from "@/types/ServerActionResponse"

// success response
export function successResponse(content: string, status = 200, type?: string): ApiResponse {
    return { ok: true, status, content, message: 'Success' , type: type}
}

// error response
export function errorResponse(message: string, status= 500, type?: string): ApiResponse {
    return { ok: false, status, content: '', message, type: type}
}

export function successActionResponse<T>(params: ServerActionResponse<T>): ServerActionResponse<T> {
    return { success: true, message: params.message, content: params.content, type: params.type}
}

export function errorActionResponse<T>(params: ServerActionResponse<T>): ServerActionResponse<T> {
    return { success: false, message: params.message, content: params.content, type: params.type}
}