import "./globals.css";
import { Toaster } from "react-hot-toast";


export default function RootLayout({ children }) {
    return (
        <html lang="en">
        <body className="bg-gray-100">
        {children}
        <Toaster position="top-right" />
        </body>
        </html>
    );
}
