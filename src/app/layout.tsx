import type { Metadata } from "next";
import { League_Spartan, Montserrat } from "next/font/google";
import "./globals.css";

const leagueSpartan = League_Spartan({
  subsets: ["latin"],
  weight: ["700", "800", "900"], // Force heavy weights for the Canva look
  variable: "--font-league",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600"], // Clean body weights
  variable: "--font-montserrat",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Lenga AI | Design on Autopilot",
  description: "Autonomous creative agent for the modern entrepreneur.",
  icons: {
    icon: "./icon.svg"
  }
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${leagueSpartan.variable} ${montserrat.variable} font-sans antialiased bg-background text-text`}
      >
        {children}
      </body>
    </html>
  );
}