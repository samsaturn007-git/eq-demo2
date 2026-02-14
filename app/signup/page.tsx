import { Suspense } from "react";
import { AuthCard } from "@/components/auth/auth-card";

export default function SignupPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-4 py-10 dark:bg-[#09090f]">
      <Suspense>
        <AuthCard mode="signup" />
      </Suspense>
    </main>
  );
}
