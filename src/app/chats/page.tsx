"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatWhen } from "@/components/feed/RideCard";
import { timeAgo } from "@/components/ride/shared";
import { loadMyChats, type ChatListItem } from "@/lib/chat";
import { isSupabaseConfigured } from "@/lib/supabase/client";

export default function ChatsPage() {
  const [items, setItems] = useState<ChatListItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadMyChats()
      .then(setItems)
      .catch((e) => setError(e.message ?? "Couldn't load your chats"));
  }, []);

  return (
    <div className="mx-auto min-h-dvh max-w-md bg-paper px-5 pb-12 pt-5">
      <Link href="/" className="btn text-[14px] text-brand-dark">
        ← Back to rides
      </Link>
      <h1 className="display mt-4 text-[44px] text-brand">Chats</h1>
      <p className="mt-1 font-serif italic">Group chats for rides you&apos;re hosting or riding in.</p>

      {!isSupabaseConfigured && (
        <p className="mt-6 border-l-4 border-gold bg-white p-3">Demo mode: chats need Supabase connected.</p>
      )}
      {error && <p className="mt-6 border-l-4 border-brand bg-white p-3 text-brand-dark">{error}</p>}
      {items === null && !error && isSupabaseConfigured && (
        <div className="mt-6 h-24 animate-pulse rounded-md bg-[#e4dfdb]" />
      )}

      {items && items.length === 0 && isSupabaseConfigured && (
        <div className="mt-10 text-center">
          <p className="display text-[26px] text-ink">No chats yet</p>
          <p className="mt-2 font-serif italic">
            A chat opens once you&apos;re accepted on a ride, or you accept someone on yours.
          </p>
        </div>
      )}

      <ul className="mt-6 space-y-3">
        {items?.map(({ ride, role, last }) => (
          <li key={ride.id}>
            <Link
              href={`/rides/${ride.id}/chat`}
              className="block rounded-md bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.12)] hover:shadow-[0_2px_8px_rgba(0,0,0,0.18)]"
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="display truncate text-[22px] text-ink">{ride.destination}</span>
                <span className={`btn shrink-0 px-1.5 py-0.5 text-[11px] ${role === "host" ? "bg-brand text-white" : "bg-gold text-ink"}`}>
                  {role === "host" ? "Hosting" : "Riding"}
                </span>
              </div>
              <p className="text-[14px]">
                {formatWhen(ride.depart_at, ride.flexible_mins)}
                {ride.status === "cancelled" && <strong className="text-brand-dark"> · Cancelled</strong>}
              </p>
              <p className="mt-1.5 truncate text-[15px] text-ink">
                {last ? (
                  <>
                    {last.body} <span className="text-[13px] text-[#888]">· {timeAgo(last.created_at)}</span>
                  </>
                ) : (
                  <span className="font-serif italic text-text">No messages yet</span>
                )}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
