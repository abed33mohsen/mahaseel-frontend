export function cld(url, width) {
    const marker = "/upload/";
    const i = url.indexOf(marker);
    if (i === -1 || !url.includes("res.cloudinary.com"))
        return url;
    const rest = url.slice(i + marker.length);
    if (/^(?:[a-z]_[^/]+,?)+\//.test(rest))
        return url;
    return `${url.slice(0, i + marker.length)}f_auto,q_auto,w_${width}/${rest}`;
}
