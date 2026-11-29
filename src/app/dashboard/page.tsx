import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  const role = (session.user as any)?.role;
  if (role === "ADMIN") {
    redirect("/admin");
  } else if (role === "COORDINATOR") {
    redirect("/coordinator");
  } else if (role === "PARTNER") {
    redirect("/partner");
  }

  redirect("/");
}
