
export type AppErrorCode =
  | "AUTH"
  | "VALIDATION"
  | "RATE_LIMIT"
  | "NOT_FOUND"
  | "DB_ERROR"
  | "NETWORK"
  | "UNKNOWN"

export class AppError extends Error {
  code: AppErrorCode

  constructor(message: string, code: AppErrorCode) {
    super(message)          // calls the base Error constructor, sets `this.message`
    this.name = "AppError"  // overrides the default "Error" name
    this.code = code
    
    Object.setPrototypeOf(this, AppError.prototype)
  }
}