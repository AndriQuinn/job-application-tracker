export function formatDateStamp(timestamp: string | null): string {
    if (!timestamp) return ""
    return new Date(timestamp).toISOString().split("T")[0]
}

export function formatDateDisplay(timestamp: string| null): string { 
    if (!timestamp) return "N/A"
    const date = new Date(timestamp).toString().split(' ')
    return `${date[1]} ${date[2]}`
}