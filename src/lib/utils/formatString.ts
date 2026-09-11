export function getInitials(name: string | null | undefined): string {
    
    if(!name) return "N/A"

    if (name.trim().split(" ").length > 1) {
        // multiple words → first letter of each
        return name
            .trim()
            .split(" ")
            .map(word => word[0])
            .join("")
            .toUpperCase()
    }

    // single word → first 2 letters
    return name.trim().slice(0, 2).toUpperCase()
}