"use client";

import Link from "next/link";
import { TopNav } from "@/components/BottomNav";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ReportButton } from "@/components/ReportButton";
import { formatWhen } from "@/components/feed/RideCard";
import { personName } from "@/components/ride/shared";
import { fetchPerson, loadChat, sendMessage, subscribeToChat, type ChatRoom } from "@/lib/chat";

function dayLabel(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
}

const timeOf = (iso: string) => new Date(iso).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });

export default function ChatPage() {
  const { id } = useParams<{ id: string }>();
  const [room, setRoom] = useState<ChatRoom | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "missing" | "error">("loading");
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);

  // Initial load.
  useEffect(() => {
    loadChat(id)
      .then((r) => {
        setRoom(r);
        setState(r ? "ready" : "missing");
      })
      .catch((e) => {
        setError(e.message ?? "Couldn't load the chat");
        setState("error");
      });
  }, [id]);

  // Live updates: new messages from anyone in the chat appear instantly.
  const allowed = room?.allowed ?? false;
  const known = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (room) Object.keys(room.people).forEach((pid) => known.current.add(pid));
  }, [room]);
  useEffect(() => {
    if (!allowed) return;
    return subscribeToChat(id, (m) => {
      setRoom((r) => (r && !r.messages.some((x) => x.id === m.id) ? { ...r, messages: [...r.messages, m] } : r));
      // First message from someone we haven't loaded yet: fetch their name once.
      if (!known.current.has(m.sender_id)) {
        known.current.add(m.sender_id);
        fetchPerson(m.sender_id).then((p) => {
          if (p) setRoom((r) => (r ? { ...r, people: { ...r.people, [m.sender_id]: p } } : r));
        });
      }
    });
  }, [id, allowed]);

  // Keep the newest message in view.
  const count = room?.messages.length ?? 0;
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "end" });
  }, [count]);

  async function send(e?: React.FormEvent) {
    e?.preventDefault();
    if (!room || !draft.trim() || sending) return;
    setSending(true);
    setError(null);
    try {
      const m = await sendMessage(room.ride.id, room.me, draft);
      setRoom((r) => (r && !r.messages.some((x) => x.id === m.id) ? { ...r, messages: [...r.messages, m] } : r));
      setDraft("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSending(false);
    }
  }

  return (
    <>
    <TopNav />
    <div className="mx-auto flex h-dvh max-w-md flex-col bg-paper md:h-[calc(100dvh-4rem)] md:max-w-3xl md:border-x md:border-line">
      <header className="border-b border-line bg-paper px-4 pb-3 pt-4">
        <Link href={`/rides/${id}`} className="btn text-[14px] text-brand-dark">
          ← Ride details
        </Link>
        {room && (
          <>
            <h1 className="display mt-2 truncate text-[28px] text-brand">{room.ride.destination}</h1>
            <p className="text-[14px]">
              {formatWhen(room.ride.depart_at, room.ride.flexible_mins)} ·{" "}
              <span className="font-serif italic">private to the host and accepted riders</span>
            </p>
            {room.allowed && (
              <ReportButton rideId={room.ride.id} context="chat" subject="this chat" className="mt-1 !text-[13px]" />
            )}
          </>
        )}
      </header>

      {state === "loading" && <div className="m-4 h-40 animate-pulse rounded-md bg-[#e4dfdb]" />}
      {state === "missing" && <p className="m-4 font-serif italic">This ride doesn&apos;t exist anymore.</p>}
      {state === "error" && <p className="m-4 border-l-4 border-brand bg-white p-3 text-brand-dark">{error}</p>}

      {state === "ready" && room && !room.allowed && (
        <div className="m-4 border-l-4 border-gold bg-white p-4">
          <p className="display text-[22px] text-ink">Riders only</p>
          <p className="mt-1">
            This chat is only for the host and accepted riders. Request to join from the{" "}
            <Link href={`/rides/${id}`} className="font-semibold text-brand-dark underline">
              ride page
            </Link>
            .
          </p>
        </div>
      )}

      {state === "ready" && room?.allowed && (
        <>
          <main className="flex-1 space-y-1 overflow-y-auto px-4 py-4" aria-live="polite">
            {room.messages.length === 0 && (
              <div className="py-10 text-center">
                <p className="display text-[24px] text-ink">Say hi</p>
                <p className="mt-1 font-serif italic">Sort out the pickup spot, luggage and timing here.</p>
              </div>
            )}
            {room.messages.map((m, i) => {
              const prev = room.messages[i - 1];
              const mine = m.sender_id === room.me;
              const newDay = !prev || dayLabel(prev.created_at) !== dayLabel(m.created_at);
              const newSender = newDay || !prev || prev.sender_id !== m.sender_id;
              const isHost = m.sender_id === room.ride.host_id;
              return (
                <div key={m.id}>
                  {newDay && (
                    <p className="btn my-3 text-center text-[12px] text-[#888]">{dayLabel(m.created_at)}</p>
                  )}
                  <div className={`flex flex-col ${mine ? "items-end" : "items-start"} ${newSender ? "mt-3" : ""}`}>
                    {newSender && !mine && (
                      <span className="mb-0.5 px-1 text-[13px] font-semibold text-ink">
                        {personName(room.people[m.sender_id])}
                        {isHost && <span className="btn ml-1.5 bg-brand px-1 py-px text-[10px] text-white">Host</span>}
                      </span>
                    )}
                    <div
                      className={`max-w-[80%] whitespace-pre-line break-words rounded-lg px-3 py-2 text-[16px] ${
                        mine ? "bg-brand text-white" : "bg-white text-ink shadow-[0_1px_2px_rgba(0,0,0,0.1)]"
                      }`}
                    >
                      {m.body}
                    </div>
                    <span className="mt-0.5 px-1 text-[11px] text-[#888]">{timeOf(m.created_at)}</span>
                  </div>
                </div>
              );
            })}
            <div ref={bottom} />
          </main>

          <form onSubmit={send} className="border-t border-line bg-white px-3 py-2">
            {error && <p className="mb-2 text-[14px] text-brand-dark">{error}</p>}
            <div className="flex items-end gap-2">
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  // Enter sends on a keyboard; Shift+Enter makes a new line.
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    send();
                  }
                }}
                rows={1}
                maxLength={2000}
                placeholder="Message the group…"
                aria-label="Message"
                className="max-h-32 min-h-[44px] flex-1 resize-none rounded-[3px] border border-[#bbb] px-3 py-2.5 text-[16px] text-ink outline-none focus:border-brand"
              />
              <button
                type="submit"
                disabled={sending || !draft.trim()}
                className="btn h-[44px] shrink-0 bg-brand px-4 text-[15px] text-white disabled:opacity-50"
              >
                Send
              </button>
            </div>
          </form>
        </>
      )}
    </div>
    </>
  );
}
