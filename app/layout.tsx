import type { Metadata, Viewport } from "next";
import { Poppins, UnifrakturMaguntia } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-poppins",
});

const blackletter = UnifrakturMaguntia({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-blackletter",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0d3b2e",
};

export const metadata: Metadata = {
  title: "Vishwas Institute | Computer Courses & QR Certificate Verification",
  description: "Practical computer training in Faridabad with QR-verified E-Certificates.",
  icons: {
    icon: "/images/logo.png",
    apple: "/images/logo.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Vishwas Institute",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${poppins.variable} ${blackletter.variable}`}>
      <body className={poppins.className}>{children}</body>
    </html>
  );
}
