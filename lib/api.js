const API_URL = "https://qr-menu-production-a357.up.railway.app/api";

export async function apiRequest(path, method = "GET", body, token) {
    const res = await fetch(API_URL + path, {
        method,
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: "Bearer " + token } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "API Error");
    return data;
}
