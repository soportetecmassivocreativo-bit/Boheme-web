import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import MaintenanceGuard from "@/components/ui/MaintenanceGuard";
import { getAdminSession } from "@/lib/auth";
import { getSiteSettings } from "@/lib/settings";
import {
    DEFAULT_MAINTENANCE_CONFIG,
    getMaintenanceConfig,
    hasMaintenanceAuthorization,
    MAINTENANCE_ENV_LABEL,
} from "@/lib/maintenance";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
    title: "BOHEME | Equipos y Accesorios",
    description: "Gorros quirúrgicos, lanyards, accesorios y equipos médicos de alta calidad.",
    icons: {
        icon: [
            { url: "/favicon-dev.svg?v=3", type: "image/svg+xml" },
            { url: "/icon?v=3", type: "image/png", sizes: "64x64" },
        ],
        shortcut: ["/favicon-dev.svg?v=3"],
        apple: [{ url: "/apple-icon?v=3", sizes: "180x180", type: "image/png" }],
    },
};

export default async function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    let initialMaintenance = DEFAULT_MAINTENANCE_CONFIG;
    let initialCanBypass = false;

    try {
        initialMaintenance = await getMaintenanceConfig(false);
        const session = await getAdminSession();
        if (session) {
            const settings = await getSiteSettings();
            const matched = (settings.usuarios || []).find(
                (u) =>
                    (session.id && u.id === session.id) ||
                    u.email.trim().toLowerCase() === session.email.trim().toLowerCase()
            );
            initialCanBypass = hasMaintenanceAuthorization(matched);
        }
    } catch {
        // Safe fallback during static prerender or transient DB error
    }

    return (
        <html lang="es">
            <head>
                <script src="https://cdn.tailwindcss.com"></script>
            </head>
            <body className={`${inter.variable} font-sans antialiased bg-white text-gray-900 selection:bg-[#5F2142] selection:text-[#FFC99C]`}>
                <MaintenanceGuard
                    initialMaintenance={initialMaintenance}
                    initialCanBypass={initialCanBypass}
                    environmentLabel={MAINTENANCE_ENV_LABEL}
                >
                    {children}
                </MaintenanceGuard>
            </body>
        </html>
    );
}
