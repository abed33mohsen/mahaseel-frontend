export function normalizeIban(raw) {
    return raw.replace(/\s+/g, "").toUpperCase();
}
export function isValidIban(raw) {
    const iban = normalizeIban(raw);
    if (!/^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$/.test(iban))
        return false;
    const rearranged = iban.slice(4) + iban.slice(0, 4);
    let remainder = 0;
    for (const ch of rearranged) {
        const code = ch.charCodeAt(0);
        const digits = code >= 65 && code <= 90 ? String(code - 55) : ch;
        for (const d of digits)
            remainder = (remainder * 10 + Number(d)) % 97;
    }
    return remainder === 1;
}
