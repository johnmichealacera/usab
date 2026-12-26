import type { Metadata } from "next";
import { Geist_Mono, Plus_Jakarta_Sans, Source_Sans_3 } from "next/font/google";
import { Toaster } from "sonner";
import { AuthSessionProvider } from "@/components/providers/session-provider";
import { SwrProvider } from "@/components/providers/swr-provider";
import { copy } from "@/lib/copy";
import "./globals.css";

const sourceSans = Source_Sans_3({
  variable: "--font-usab-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-usab-heading",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: copy.brand.name,
  description: copy.brand.tagline,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ceb"
      className={`${sourceSans.variable} ${plusJakarta.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <AuthSessionProvider>
          <SwrProvider>
            {children}
            <Toaster richColors position="top-right" />
          </SwrProvider>
        </AuthSessionProvider>
      </body>
    </html>
  );
}
