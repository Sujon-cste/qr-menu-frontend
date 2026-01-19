"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "../../lib/api";

export default function RegisterPage() {
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [restaurantName, setRestaurantName] = useState("");
    const [slug, setSlug] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleRegister(e) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const data = await apiRequest("/auth/register", "POST", {
                email,
                password,
                restaurantName,
                slug,
            });

            localStorage.setItem("token", data.token);
            router.push("/dashboard");
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-500 to-pink-500">
            <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
                <h1 className="text-3xl font-bold text-center mb-2">Create Account</h1>
                <p className="text-center text-gray-500 mb-6">
                    Start your digital menu in minutes
                </p>

                <form onSubmit={handleRegister} className="space-y-4">
                    <input
                        className="border p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-orange-400"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <input
                        type="password"
                        className="border p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-orange-400"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    <input
                        className="border p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-orange-400"
                        placeholder="Restaurant Name"
                        value={restaurantName}
                        onChange={(e) => setRestaurantName(e.target.value)}
                        required
                    />

                    <input
                        className="border p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-orange-400"
                        placeholder="Slug (example: sujons-cafe)"
                        value={slug}
                        onChange={(e) => setSlug(e.target.value)}
                        required
                    />

                    <button
                        disabled={loading}
                        className=" hover:bg-orange-700 text-white py-3 rounded-lg w-full font-semibold disabled:opacity-50"  style={{ backgroundColor: "var(--brand)" }}
                    >
                        {loading ? "Creating account..." : "Create Account"}
                    </button>

                    {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                </form>

                <p className="text-center text-sm mt-6">
                    Already have an account?{" "}
                    <a href="/login" className="text-orange-600 font-semibold">
                        Login
                    </a>
                </p>
            </div>
        </div>
    );
}
