"use client";

import { motion } from "framer-motion";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Splash } from "@/components/Splash";
import { AppBackdrop } from "@/components/Beams";
import { TopNav } from "@/components/TopNav";
import { useStore } from "@/lib/store";

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  const { ready, user } = useStore();
  const router = useRouter();
  const pathname = usePathname();

  // Route guard: unauthenticated users go straight to /login
  useEffect(() => {
    if (ready && !user) router.replace("/login");
  }, [ready, user, router]);

  if (!ready || !user) return <Splash />;

  return (
    <div className="relative isolate min-h-screen">
      <AppBackdrop />
      <TopNav />
        <motion.main
          key={pathname}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-[1400px] px-4 pb-16 pt-6 sm:px-6 lg:pt-8"
        >
          {children}
        </motion.main>
    </div>
  );
}
