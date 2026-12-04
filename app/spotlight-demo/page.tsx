import type { Metadata } from "next";
import type { ReactNode } from "react";

import SpotlightPreview from "@/components/spotlight-demo";

export const metadata: Metadata = {
  title: "Spotlight preview",
  robots: { index: false, follow: false },
};

export default function SpotlightDemoPage(): ReactNode {
  return (
    <main className="flex min-h-svh items-center justify-center bg-muted p-4 sm:p-8">
      <SpotlightPreview />
    </main>
  );
}
