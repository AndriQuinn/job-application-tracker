import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import AppProvider from "@/context/AppContext";
import { Toaster } from "sonner"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Traba",
  description: "Track job applications with status columns (applied, interview, offer), auto-generate cover letters, and set follow-up reminders.",
  icons: {
    icon: "/paper-plane.svg"
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-black">
        <AppProvider>
            {children}
            <Toaster
              toastOptions={{
                // unstyled: true,
                classNames: {
                  toast: "bg-white border border-slate-200 rounded-xl shadow-lg p-4 flex items-center gap-3",
                  title: "text-black font-semibold",
                  description: "text-gray text-sm",
                  success: "!bg-green-600 !text-white",
                  error: "!bg-red-600 !text-white",
                },
              }}
            />
        </AppProvider>
      </body>
    </html>
  );
}
