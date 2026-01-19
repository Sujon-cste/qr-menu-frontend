"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "../../lib/api";

export default function DashboardPage() {
    const [stats, setStats] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) return;

        apiRequest("/menu", "GET", null, token).then((items) => {
            const totalItems = items.length;
            const categories = new Set(items.map((i) => i.category));
            const activeItems = items.filter((i) => i.status === "active").length;

            setStats({
                totalItems,
                totalCategories: categories.size,
                activeItems,
            });
        });
    }, []);

    if (!stats) return <p>Loading...</p>;

    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">Dashboard</h1>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Total Items */}
                <div className="bg-white p-6 rounded-xl shadow">
                    <div className="text-gray-500">Total Items</div>
                    <div className="text-3xl font-bold">{stats.totalItems}</div>
                </div>

                {/* Categories */}
                <div className="bg-white p-6 rounded-xl shadow">
                    <div className="text-gray-500">Categories</div>
                    <div className="text-3xl font-bold">{stats.totalCategories}</div>
                </div>

                {/* Active Items */}
                <div className="bg-white p-6 rounded-xl shadow">
                    <div className="text-gray-500">Active Items</div>
                    <div className="text-3xl font-bold">{stats.activeItems}</div>
                </div>
            </div>

            {/* Welcome */}
            <div className="mt-8 bg-white p-6 rounded-xl shadow">
                <h2 className="text-lg font-semibold mb-2">Welcome 🎉</h2>
                <p className="text-gray-600">
                    You can manage your menu, update your restaurant profile and generate
                    QR codes from the sidebar.
                </p>
            </div>
        </div>
    );
}
