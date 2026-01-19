"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "../../../lib/api";
import toast from "react-hot-toast";

export default function RestaurantPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [name, setName] = useState("");
    const [slug, setSlug] = useState("");
    const [logo, setLogo] = useState(null);
    const [logoFile, setLogoFile] = useState(null);
    const [themeColor, setThemeColor] = useState("#f97316");


    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            router.push("/login");
            return;
        }

        apiRequest("/restaurant/me", "GET", null, token)
            .then((data) => {
                setName(data.name || "");
                setSlug(data.slug || "");
                setLogo(data.logo || null);
                setLoading(false);
                setThemeColor(data.theme_color || "#f97316");

            })
            .catch(() => {
                localStorage.removeItem("token");
                router.push("/login");
            });
    }, []);

    async function saveRestaurant(e) {
        e.preventDefault();
        const token = localStorage.getItem("token");
        setSaving(true);

        try {
            let logoUrl = logo;

            // upload new logo if selected
            if (logoFile) {
                const formData = new FormData();
                formData.append("image", logoFile);

                const res = await fetch("https://qr-menu-production-a357.up.railway.app/api/menu/upload", {
                    method: "POST",
                    headers: {
                        Authorization: "Bearer " + token,
                    },
                    body: formData,
                });

                const data = await res.json();
                logoUrl = data.url;
            }

            await apiRequest(
                "/restaurant",
                "PUT",
                {
                    name,
                    slug,
                    logo: logoUrl,
                    theme_color: themeColor
                },
                token
            );

            toast.success("Restaurant updated successfully!");

            setLogo(logoUrl);
            setLogoFile(null);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    }

    if (loading) return <p>Loading...</p>;

    const publicUrl = `http://localhost:3000/menu/${slug}`;

    return (
        <div>
            <h1 className="text-2xl font-bold mb-4">Restaurant Settings</h1>

            <div className="bg-white p-6 rounded shadow max-w-lg">
                <form onSubmit={saveRestaurant} className="space-y-4">
                    {/* Name */}
                    <div>
                        <label className="block font-semibold mb-1">Restaurant Name</label>
                        <input
                            className="border p-2 rounded w-full"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>

                    {/* Slug */}
                    <div>
                        <label className="block font-semibold mb-1">Slug (URL name)</label>
                        <input
                            className="border p-2 rounded w-full"
                            value={slug}
                            onChange={(e) => setSlug(e.target.value)}
                            required
                        />
                        <p className="text-sm text-gray-500 mt-1">
                            Public URL: <span className="text-blue-600">{publicUrl}</span>
                        </p>
                    </div>
                    <div>
                        <label className="text-sm text-gray-600">Theme Color</label>
                        <div className="flex items-center gap-4">
                            <input
                                type="color"
                                value={themeColor}
                                onChange={(e) => setThemeColor(e.target.value)}
                                className="w-16 h-10 border rounded"
                            />
                            <div
                                className="px-4 py-2 rounded text-white font-semibold"
                                style={{ backgroundColor: themeColor }}
                            >
                                Preview
                            </div>
                        </div>
                    </div>

                    {/* Logo */}
                    <div>
                        <label className="block font-semibold mb-1">Logo</label>

                        {logo && (
                            <img
                                src={logo}
                                className="h-24 mb-2 rounded border"
                                alt="Logo"
                            />
                        )}

                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => setLogoFile(e.target.files[0])}
                            className="border p-2 rounded w-full"
                        />
                    </div>

                    {/* Save */}
                    <button
                        disabled={saving}
                        className=" text-white px-4 py-2 rounded w-full disabled:opacity-50" style={{ backgroundColor: "var(--brand)" }}
                    >
                        {saving ? "Saving..." : "Save Changes"}
                    </button>
                </form>
            </div>
        </div>
    );
}
