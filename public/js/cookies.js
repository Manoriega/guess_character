const cookieName = "userId";

function setCookie(name, value, days) {
    const date = new Date();
    date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
    const expires = "expires=" + date.toUTCString();
    document.cookie = name + "=" + encodeURIComponent(value) + ";" + expires + ";path=/;SameSite=Lax";
}

function getCookie(name) {
    const prefix = name + "=";
    const cookies = decodeURIComponent(document.cookie).split(";");
    for (let cookie of cookies) {
        cookie = cookie.trim();
        if (cookie.indexOf(prefix) === 0) {
            return cookie.substring(prefix.length);
        }
    }
    return "";
}

export function RegisterId(playerId) {
    setCookie(cookieName, playerId, 1);
}

export function GetUserId() {
    return getCookie(cookieName) || null;
}


export function DeleteUserId() {
    document.cookie = cookieName + "=; Max-Age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax";
}
