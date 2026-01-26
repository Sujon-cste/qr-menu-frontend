"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "../../../lib/api";
import { QRCodeCanvas } from "qrcode.react";

export default function QRPage() {
    const router = useRouter();
    const [restaurant, setRestaurant] = useState(null);
    const canvasRef = useRef(null);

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
    if (!restaurant) return <p>Loading...</p>;

    // const publicUrl = `http://localhost:3000/menu/${restaurant.slug}`;
    const publicUrl = `${process.env.NEXT_PUBLIC_APP_URL}/menu/${restaurant.slug}`;
    function downloadQR() {
        const canvas = document.getElementById("qr-canvas");
        const pngUrl = canvas
            .toDataURL("image/png")
            .replace("image/png", "image/octet-stream");

        const downloadLink = document.createElement("a");
        downloadLink.href = pngUrl;
        downloadLink.download = `qr-${restaurant.slug}.png`;
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
    }

    return (
        <div>
            <h1
                className="text-2xl font-bold mb-4"
                style={{ color: "var(--brand)" }}
            >
                QR Code
            </h1>


            <div className="bg-white p-6 rounded shadow max-w-md">
                <p className="mb-2 font-semibold">Public Menu URL:</p>
                <p className="mb-4 text-blue-600 break-all">{publicUrl}</p>
                {restaurant.logo && (
                    <img
                        src={restaurant.logo}
                        className="h-20 w-20 object-cover rounded-full mx-auto mb-4"
                    />
                )}
                <div className="flex justify-center mb-4">
                    <QRCodeCanvas
                        id="qr-canvas"
                        value={publicUrl}
                        size={256}
                        bgColor="#ffffff"
                        fgColor={restaurant.theme_color || "#000000"}
                        level="H"
                        includeMargin={true}
                    />

                </div>

                <button
                    onClick={downloadQR}
                    className="text-white px-4 py-2 rounded w-full"
                    style={{ backgroundColor: "var(--brand)" }}
                >
                    Download QR Code
                </button>
            </div>
        </div>
    );
}
