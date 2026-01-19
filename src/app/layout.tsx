import type { Metadata } from "next";
import { Toaster } from "sonner";
import { ReactQueryProvider } from "@/lib/react-query";
import {
  leagueSpartan,
  montserrat,
  playfairDisplay,
  lato,
  poppins,
  openSans,
  inter,
  oswald,
  roboto,
  raleway,
  nunito,
  sourceSansPro,
} from "@/features/studio/lib/fonts";
import "./globals.css";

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
        className={`${leagueSpartan.variable} ${montserrat.variable} ${playfairDisplay.variable} ${lato.variable} ${poppins.variable} ${openSans.variable} ${inter.variable} ${oswald.variable} ${roboto.variable} ${raleway.variable} ${nunito.variable} ${sourceSansPro.variable} font-sans antialiased bg-background text-text`}
      >
        <ReactQueryProvider>
          {children}
          <Toaster position="top-center" richColors />
        </ReactQueryProvider>
      </body>
    </html>
  );
}