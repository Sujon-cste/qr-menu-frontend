"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiRequest } from "../../lib/api";

import {
    LayoutDashboard,
    UtensilsCrossed,
    Store,
    QrCode,
    LogOut,
} from "lucide-react";

export default function DashboardLayout({ children }) {
    const pathname = usePathname();
    const router = useRouter();
    const [restaurant, setRestaurant] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            router.push("/login");
            return;
        }

        apiRequest("/restaurant/me", "GET", null, token)
            .then(setRestaurant)
            .catch(() => {
                localStorage.removeItem("token");
                router.push("/login");
            });
    }, []);
    useEffect(() => {
        if (restaurant?.theme_color) {
            document.documentElement.style.setProperty(
                "--brand",
                restaurant.theme_color
            );
        }
    }, [restaurant]);

    function logout() {
        if (confirm("Logout?")) {
            localStorage.removeItem("token");
            router.push("/login");
        }
    }

    const menu = [
        {
            name: "Dashboard",
            href: "/dashboard",
            icon: LayoutDashboard,
        },
        {
            name: "Menu",
            href: "/dashboard/menu",
            icon: UtensilsCrossed,
        },
        {
            name: "Restaurant",
            href: "/dashboard/restaurant",
            icon: Store,
        },
        {
            name: "QR Code",
            href: "/dashboard/qr",
            icon: QrCode,
        },
    ];

    return (
        <div className="flex min-h-screen bg-gray-100">
            {/* Sidebar */}
            <div className="w-64 bg-white shadow flex flex-col">
                {/* Brand */}
                <div className="p-4 border-b">
                    {restaurant?.logo ? (
                        <img src={restaurant.logo} className="h-12 w-12 rounded-full object-cover" />
                    ) : (
                        <div
                            className="font-bold text-lg"
                            style={{ color: "var(--brand)" }}
                        >
                            QR Menu
                        </div>
                    )}
                    {restaurant && (
                        <div className="text-sm text-gray-500 truncate">
                            {restaurant.name}
                        </div>
                    )}
                </div>

                {/* Menu */}
                <nav className="p-2 space-y-1 flex-1">
                    {menu.map((item) => {
                        const active = pathname === item.href;
                        const Icon = item.icon;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center gap-3 p-3 rounded-lg transition ${
                                    active
                                        ? "text-white font-semibold"
                                        : "hover:bg-gray-100"
                                }`}
                                style={active ? { backgroundColor: "var(--brand)" } : {}}
                            >
                                <Icon size={20} />
                                {item.name}
                            </Link>
                        );
                    })}
                </nav>

                {/* Logout */}
                <div className="p-4 border-t">
                    <button
                        onClick={logout}
                        className="flex items-center gap-2 text-red-600 hover:text-red-700"
                    >
                        <LogOut size={18} />
                        Logout
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 p-6">{children}</div>
        </div>
    );
}
