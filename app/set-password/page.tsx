import { Logo } from "@/components/logo";
import { SetPasswordForm } from "./set-password-form";

export default async function SetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-muted/40 px-4 py-8 sm:px-6">
      <Logo />
      <SetPasswordForm token={token} />
    </main>
  );
}