import { SignUp } from '@clerk/nextjs';

export default function Page() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#070d1f]">
      <SignUp routing="path" path="/sign-up" />
    </main>
  );
}
