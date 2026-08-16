export type ServerActionResponse<T = undefined> = {
    success?: boolean
    content?: T 
    message: string,
    type?: string
}
