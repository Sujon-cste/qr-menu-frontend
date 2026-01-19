"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "../../lib/api";
import toast from "react-hot-toast";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    async function handleLogin(e) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const data = await apiRequest("/auth/login", "POST", {
                email,
                password,
            });

            localStorage.setItem("token", data.token);
            router.push("/dashboard");
        } catch (err) {
            toast.error(err.message)

        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-500 to-pink-500">
            <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
                <h1 className="text-3xl font-bold text-center mb-2">QR Menu</h1>
                <p className="text-center text-gray-500 mb-6">
                    Sign in to your restaurant dashboard
                </p>

                <form onSubmit={handleLogin} className="space-y-4">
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

                    <button
                        disabled={loading}
                        className=" hover:bg-orange-700 text-white py-3 rounded-lg w-full font-semibold disabled:opacity-50" style={{ backgroundColor: "var(--brand)" }}
                    >
                        {loading ? "Signing in..." : "Login"}
                    </button>

                    {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                </form>

                <p className="text-center text-sm mt-6">
                    Don&apos;t have an account?{" "}
                    <a href="/register" className="text-orange-600 font-semibold">
                        Create one
                    </a>
                </p>
            </div>
        </div>
    );
}
