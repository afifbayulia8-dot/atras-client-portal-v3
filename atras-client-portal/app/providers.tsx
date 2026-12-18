"use client";

import { MotionConfig } from "framer-motion";
import { GlassBars } from "@/components/GlassBars";
import { ToastProvider } from "@/components/ui/Toast";
import { StoreProvider } from "@/lib/store";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <StoreProvider>
          {children}
          <GlassBars />
        </StoreProvider>
      </ToastProvider>
    </MotionConfig>
  );
}
