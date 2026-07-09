import { SignIn } from '@clerk/nextjs';

export default function Page() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#070d1f]">
      <SignIn routing="path" path="/sign-in" />
    </main>
  );
}
