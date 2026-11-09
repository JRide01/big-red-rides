import Link from "next/link";
import { Wordmark } from "@/components/Wordmark";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col items-start justify-center bg-paper px-6">
      <Wordmark />
      <p className="display mt-10 text-[72px] leading-none text-brand">Wrong turn.</p>
      <p className="mt-3 font-serif text-[18px] italic">That page doesn&apos;t exist, or the ride was removed.</p>
      <Link href="/" className="btn mt-8 bg-brand px-6 py-3.5 text-[17px] text-white hover:bg-brand-dark">
        Back to rides →
      </Link>
    </div>
  );
}
