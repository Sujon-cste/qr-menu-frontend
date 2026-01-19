"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export default function PublicMenuPage() {
    const params = useParams();
    const slug = params.slug;

    const [data, setData] = useState(null);
    const [activeCategory, setActiveCategory] = useState("All");
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(`https://qr-menu-production-a357.up.railway.app/api/public/menu/${slug}`)
            .then((r) => r.json())
            .then((d) => {
                setData(d);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, [slug]);

    // ✅ THEME EFFECT MUST BE HERE (TOP LEVEL)
    useEffect(() => {
        if (data?.restaurant?.theme_color) {
            document.documentElement.style.setProperty(
                "--brand",
                data.restaurant.theme_color
            );
        }
    }, [data]);

    if (loading) return <div className="p-4">Loading menu...</div>;
    if (!data) return <div className="p-4">Menu not found</div>;

    const restaurant = data.restaurant;
    const items = data.items || [];

    const visibleItems = items.filter((i) => i.status === "active");

    const categories = ["All", ...new Set(visibleItems.map((i) => i.category))];

    const filteredItems = visibleItems.filter((i) => {
        const matchCategory =
            activeCategory === "All" || i.category === activeCategory;

        const matchSearch = i.name.toLowerCase().includes(search.toLowerCase());

        return matchCategory && matchSearch;
    });

    return (
        <div className="min-h-screen bg-gray-100">
            {/* Header */}
            <div className="bg-white shadow sticky top-0 z-10">
                <div className="p-4 flex items-center gap-3">
                    {restaurant.logo && (
                        <img
                            src={restaurant.logo}
                            className="h-12 w-12 rounded-full object-cover"
                        />
                    )}
                    <div>
                        <div className="text-xl font-bold">{restaurant.name}</div>
                        <div className="text-sm text-gray-500">Digital Menu</div>
                    </div>
                </div>

                {/* Search */}
                <div className="px-4 pb-3">
                    <input
                        className="border p-3 rounded-lg w-full"
                        placeholder="Search food..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                {/* Category Tabs */}
                <div className="flex gap-2 px-4 pb-3 overflow-x-auto">
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setActiveCategory(cat)}
                            className={`px-4 py-2 rounded-full border whitespace-nowrap ${
                                activeCategory === cat
                                    ? "text-white"
                                    : "bg-white"
                            }`}
                            style={activeCategory === cat ? { backgroundColor: "var(--brand)" } : {}}

                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {/* Menu Grid */}
            <div className="p-4 grid grid-cols-2 gap-4">
                {filteredItems.map((item) => (
                    <div
                        key={item.id}
                        className="bg-white rounded-2xl shadow overflow-hidden"
                    >
                        <div className="h-36 bg-gray-100 relative">
                            {item.image_url ? (
                                <img
                                    src={item.image_url}
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <div className="h-full flex items-center justify-center text-gray-400">
                                    No Image
                                </div>
                            )}

                            {/* Price badge */}
                            <div className="absolute bottom-2 right-2  text-white text-sm font-bold px-3 py-1 rounded-full" style={{ backgroundColor: "var(--brand)" }}>
                                ৳{item.price}
                            </div>
                        </div>

                        <div className="p-3">
                            <div className="font-bold text-sm">{item.name}</div>
                            <div className="text-xs text-gray-500">{item.category}</div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

