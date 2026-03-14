/**
 * Utility functions for ID conversion between string and UUID formats
 * Since the auth system uses string IDs (e.g., "1", "2") but database expects UUID,
 * we need to convert between them for compatibility.
 */

/**
 * Convert a string ID to UUID format
 * For example: "1" -> "00000000-0000-0000-0000-000000000001"
 */
export function stringToUuid(id: string): string {
    // If it's already a UUID format, return as-is
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
        return id.toLowerCase();
    }

    // Convert numeric string to zero-padded UUID
    const num = parseInt(id, 10);
    if (!isNaN(num)) {
        return `00000000-0000-0000-0000-${num.toString(16).padStart(12, '0')}`;
    }

    // For non-numeric strings, create a deterministic UUID
    let hash = 0;
    for (let i = 0; i < id.length; i++) {
        hash = ((hash << 5) - hash) + id.charCodeAt(i);
        hash = hash & hash;
    }

    return `00000000-0000-0000-${(hash >>> 0).toString(16).padStart(4, '0')}-${id.substring(0, 12).padEnd(12, '0')}`;
}

/**
 * Convert UUID back to original string ID if possible
 */
export function uuidToString(uuid: string): string {
    // If it's our zero-padded format, extract the number
    if (uuid.startsWith('00000000-0000-0000-0000-')) {
        const hexPart = uuid.substring(24);
        const num = parseInt(hexPart, 16);
        if (!isNaN(num) && num > 0) {
            return num.toString();
        }
    }
    return uuid;
}