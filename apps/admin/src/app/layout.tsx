import type { Metadata } from "next";
import { Inter, Geist } from "next/font/google";
import "./globals.css";
import Providers from "./providers";
import { SideRays } from "@arenaos/ui";
import { ClerkProvider } from "@clerk/nextjs";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export const metadata: Metadata = {
  title: "ArenaOS - Smart Stadium Operations",
  description: "AI-powered Smart Stadium Operating System for FIFA World Cup 2026",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const isPlaceholder = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.includes('ZHVtbXkuY2xlcmsuYWNjb3VudHMuZGV2JA') || !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

  const content = (
    <html
      lang="en"
      className={cn("h-full", "antialiased", "font-sans", geist.variable)}
    >
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;700;800&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-full flex flex-col bg-slate-950 text-slate-100 relative">
        <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none z-0">
          <SideRays
            speed={1.2}
            rayColor1="#22d3ee"
            rayColor2="#0c1324"
            intensity={1.2}
            spread={1.5}
            origin="top-right"
            tilt={15}
            saturation={1.0}
            blend={0.5}
            falloff={2.0}
            opacity={0.25}
          />
        </div>
        <Providers>
          <div className="relative z-10 flex-grow flex flex-col">
            {children}
          </div>
        </Providers>
      </body>
    </html>
  );

  if (isPlaceholder) {
    // ponytail: Avoid ClerkProvider wrapper locally to prevent client-side redirect calls to dummy endpoints
    return content;
  }

  return (
    <ClerkProvider>
      {content}
    </ClerkProvider>
  );
}
