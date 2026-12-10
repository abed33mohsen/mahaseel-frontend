/**
 * Each section owns one dictionary file: `export default defineDict({ ar: {...}, en: {...} })`.
 * `en` must define exactly the keys of `ar` — a missing or extra key is a compile error.
 */
export function defineDict(d) {
    return d;
}
export function makeT(dict, locale) {
    return (key, vars) => {
        let out = dict[locale][key] ?? dict.ar[key] ?? key;
        if (vars) {
            for (const [name, value] of Object.entries(vars)) {
                out = out.replaceAll(`{${name}}`, String(value));
            }
        }
        return out;
    };
}
