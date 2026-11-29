"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Loader2 } from "lucide-react";

export default function DashboardRedirect() {
  const router = useRouter();
  const { data: session, status } = useSession();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (status === "authenticated") {
      const role = (session?.user as any)?.role;
      if (role === "ADMIN") {
        router.push("/admin");
      } else if (role === "COORDINATOR") {
        router.push("/coordinator");
      } else if (role === "PARTNER") {
        router.push("/partner");
      } else {
        router.push("/");
      }
    }
  }, [status, session, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg">
      <Loader2 className="w-8 h-8 animate-spin text-primary" />
    </div>
  );
}
