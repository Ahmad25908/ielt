import type { Metadata } from "next";
import { Inter, Noto_Nastaliq_Urdu } from "next/font/google";
import "./globals.css";
import { LocalizationProvider } from "@/components/providers/localization-provider";
import { AuthProvider } from "@/components/providers/auth-provider";
import { ToastProvider } from "@/components/providers/toast-provider";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const urdu = Noto_Nastaliq_Urdu({ subsets: ["arabic"], variable: "--font-urdu", weight: ["400", "700"] });

export const metadata: Metadata = {
  title: {
    default: "IELTS Writing & Speaking Checker - AI-Powered IELTS Preparation",
    template: "%s | IELTS Checker"
  },
  description: "AI-powered IELTS preparation platform for Pakistani students. Get instant feedback on writing and speaking with band scores, detailed analysis, and improvement tips.",
  keywords: ["IELTS", "IELTS preparation", "IELTS writing", "IELTS speaking", "AI grading", "band score", "Pakistan", "English learning"],
  authors: [{ name: "IELTS Checker Team" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://ielts-checker.com",
    title: "IELTS Writing & Speaking Checker",
    description: "AI-powered IELTS preparation for Pakistani students",
    siteName: "IELTS Checker",
  },
  twitter: {
    card: "summary_large_image",
    title: "IELTS Writing & Speaking Checker",
    description: "AI-powered IELTS preparation for Pakistani students",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${urdu.variable} antialiased min-h-screen flex flex-col`}
        suppressHydrationWarning
      >
        <LocalizationProvider>
          <AuthProvider>
            <ToastProvider />
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </AuthProvider>
        </LocalizationProvider>
      </body>
    </html>
  );
}
