"use client";

import { useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { FilterBar } from "@/components/feed/FilterBar";
import { KIND_STYLES, RideCard, formatWhen, priceLine, seatsLine } from "@/components/feed/RideCard";
import { RideList } from "@/components/feed/RideList";
import { Wordmark } from "@/components/Wordmark";
import { SAMPLE_PEOPLE, SAMPLE_RIDES } from "@/lib/sample-rides";
import { CATEGORY_LABELS, KIND_LABELS, type FeedFilters, type Ride, type RideCategory, type RideKind } from "@/lib/types";

/*
 * "Test it out": a self-contained copy of the app running on made-up data in
 * the visitor's browser. Nothing is saved or sent anywhere. Other "students"
 * respond on a timer so the whole flow can be tried alone.
 */

export type Task = "filter" | "open" | "join" | "post" | "chat";

/** Lets the page drive the sandbox for the automatic "Watch the demo" walkthrough. */
export interface SandboxHandle {
  goFeed: () => void;
  filterCategory: (c: RideCategory | "all") => void;
  openFirst: (match: (r: Ride) => boolean) => void;
  join: () => void;
  openChat: () => void;
  send: (text: string) => void;
  openPost: () => void;
  postSample: () => void;
  acceptFirst: () => void;
}

type Screen =
  | { name: "feed" }
  | { name: "ride"; id: string }
  | { name: "chat"; id: string }
  | { name: "post" }
  | { name: "mine" }
  | { name: "chats" };

type Join = { status: "pending" | "accepted"; seats: number };
type Incoming = { id: string; name: string; year: number; seats: number; note: string; status: "pending" | "accepted" | "declined" };
type Message = { from: string; mine?: boolean; host?: boolean; text: string };

const ME = { full_name: "You", class_year: 2028 };
const short = (y: number) => `'${String(y).slice(2)}`;

export function Sandbox({
  onTask,
  ref,
  caption,
}: {
  onTask: (t: Task) => void;
  ref?: React.Ref<SandboxHandle>;
  /** Shown as a banner at the top of the screen while the demo plays. */
  caption?: string | null;
}) {
  const [rides, setRides] = useState<Ride[]>(SAMPLE_RIDES);
  const [mine, setMine] = useState<string[]>([]);
  const [joins, setJoins] = useState<Record<string, Join>>({});
  const [incoming, setIncoming] = useState<Record<string, Incoming[]>>({});
  const [messages, setMessages] = useState<Record<string, Message[]>>({});
  const [screen, setScreen] = useState<Screen>({ name: "feed" });
  const [filters, setFilters] = useState<FeedFilters>({ kind: "all", category: "all", search: "" });
  const [toast, setToast] = useState<string | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Latest state, for the demo controls (they run outside React's render cycle).
  const live = useRef({ rides, screen, incoming, filters, visible: [] as Ride[] });
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [screen]);

  const later = (ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms));
  };
  const flash = (text: string) => {
    setToast(text);
    later(2600, () => setToast((t) => (t === text ? null : t)));
  };
  const go = (s: Screen) => setScreen(s);
  const rideById = (id: string) => rides.find((r) => r.id === id)!;

  function updateFilters(f: FeedFilters) {
    setFilters(f);
    if (f.category !== "all" || f.kind !== "all" || f.search) onTask("filter");
  }

  const visible = useMemo(() => {
    const term = filters.search.trim().toLowerCase();
    return rides.filter(
      (r) =>
        (filters.kind === "all" || r.kind === filters.kind) &&
        (filters.category === "all" || r.category === filters.category) &&
        (!term || r.destination.toLowerCase().includes(term)),
    );
  }, [rides, filters]);
  live.current = { rides, screen, incoming, filters, visible };

  useImperativeHandle(ref, () => ({
    goFeed: () => {
      setFilters({ kind: "all", category: "all", search: "" });
      go({ name: "feed" });
    },
    filterCategory: (c) => {
      go({ name: "feed" });
      updateFilters({ ...live.current.filters, category: c });
    },
    openFirst: (match) => {
      const r = live.current.rides.find(match);
      if (r) openRide(r.id);
    },
    join: () => {
      const s = live.current.screen;
      if (s.name === "ride") requestToJoin(live.current.rides.find((r) => r.id === s.id)!, 1);
    },
    openChat: () => {
      const s = live.current.screen;
      if (s.name === "ride") go({ name: "chat", id: s.id });
    },
    send: (text) => {
      const s = live.current.screen;
      if (s.name === "chat") send(s.id, text);
    },
    openPost: () => go({ name: "post" }),
    postSample: () => {
      const t = new Date();
      t.setDate(t.getDate() + 1);
      t.setHours(8, 0, 0, 0);
      postRide({
        id: `mine-${Date.now()}`,
        host_id: "me",
        kind: "split",
        category: "airport",
        origin: "Denison University",
        destination: "CMH – John Glenn Airport",
        depart_at: t.toISOString(),
        flexible_mins: 30,
        seats: 3,
        seats_filled: 0,
        price_per_seat: null,
        est_total_cost: 60,
        notes: "Flight at 11. Booking an UberXL from Slayter.",
        status: "open",
        created_at: new Date().toISOString(),
        host: ME,
      });
    },
    acceptFirst: () => {
      const s = live.current.screen;
      if (s.name !== "ride") return;
      const q = (live.current.incoming[s.id] ?? []).find((x) => x.status === "pending");
      if (q) decide(s.id, q.id, "accepted");
    },
  }));

  // ── actions ────────────────────────────────────────────────
  function openRide(id: string) {
    onTask("open");
    go({ name: "ride", id });
  }

  function requestToJoin(ride: Ride, seats: number) {
    onTask("join");
    setJoins((j) => ({ ...j, [ride.id]: { status: "pending", seats } }));
    flash(ride.kind === "request" ? "Offer sent!" : "Request sent!");
    const host = ride.host?.full_name ?? "The host";
    later(2200, () => {
      setJoins((j) => ({ ...j, [ride.id]: { status: "accepted", seats } }));
      setRides((rs) =>
        rs.map((r) => {
          if (r.id !== ride.id) return r;
          const filled = r.kind === "request" ? r.seats : Math.min(r.seats, r.seats_filled + seats);
          return { ...r, seats_filled: filled, status: filled >= r.seats ? "full" : r.status };
        }),
      );
      setMessages((m) => ({
        ...m,
        [ride.id]: [
          ...(m[ride.id] ?? []),
          { from: host, host: true, text: `Welcome! Let's meet outside Slayter ${ride.kind === "request" ? "whenever works for you" : "10 minutes early"}.` },
        ],
      }));
      flash(`${host} accepted you! 🎉`);
    });
  }

  function postRide(r: Ride) {
    onTask("post");
    setRides((rs) => [...rs, r].sort((a, b) => a.depart_at.localeCompare(b.depart_at)));
    setMine((m) => [...m, r.id]);
    go({ name: "ride", id: r.id });
    flash("Your ride is posted!");
    // Someone notices it a few seconds later.
    const p = SAMPLE_PEOPLE[Math.floor(Math.random() * SAMPLE_PEOPLE.length)];
    later(3500, () => {
      setIncoming((inc) => ({
        ...inc,
        [r.id]: [
          {
            id: `${r.id}-req`,
            name: p.name,
            year: p.year,
            seats: 1,
            note: r.kind === "request" ? "I'm heading that way, I can drive you!" : "I'm in! One backpack, flexible on pickup.",
            status: "pending",
          },
        ],
      }));
      flash(`New ${r.kind === "request" ? "driver offer" : "request"} from ${p.name}`);
    });
  }

  function decide(rideId: string, reqId: string, status: "accepted" | "declined") {
    setIncoming((inc) => ({
      ...inc,
      [rideId]: (inc[rideId] ?? []).map((q) => (q.id === reqId ? { ...q, status } : q)),
    }));
    if (status === "accepted") {
      const q = (live.current.incoming[rideId] ?? []).find((x) => x.id === reqId)!;
      setRides((rs) =>
        rs.map((r) =>
          r.id === rideId
            ? {
                ...r,
                seats_filled: r.kind === "request" ? r.seats : Math.min(r.seats, r.seats_filled + q.seats),
                status: r.kind === "request" || r.seats_filled + q.seats >= r.seats ? "full" : r.status,
              }
            : r,
        ),
      );
      setMessages((m) => ({
        ...m,
        [rideId]: [...(m[rideId] ?? []), { from: `${q.name} ${short(q.year)}`, text: "Thanks for accepting! Where should we meet?" }],
      }));
      flash(`${q.name} is in. Group chat is open.`);
    }
  }

  function send(rideId: string, text: string) {
    onTask("chat");
    setMessages((m) => ({ ...m, [rideId]: [...(m[rideId] ?? []), { from: "You", mine: true, text }] }));
    const ride = rideById(rideId);
    const hosting = mine.includes(rideId);
    const replier = hosting
      ? (incoming[rideId] ?? []).find((q) => q.status === "accepted")
      : null;
    const name = hosting ? (replier ? `${replier.name} ${short(replier.year)}` : null) : ride.host?.full_name ?? "Host";
    if (!name) return;
    const replies = ["Sounds good! 👍", "Perfect, see you then.", "Works for me. I'll text if I'm running late.", "Great, I'll Venmo you after."];
    later(1500, () =>
      setMessages((m) => ({
        ...m,
        [rideId]: [...(m[rideId] ?? []), { from: name, host: !hosting, text: replies[(m[rideId]?.length ?? 0) % replies.length] }],
      })),
    );
  }

  // ── screens ────────────────────────────────────────────────
  let content: React.ReactNode;
  let tab: "feed" | "mine" | "post" | "chats" = "feed";

  if (screen.name === "feed") {
    content = (
      <div>
        <div className="space-y-3 px-4 pb-1 pt-4">
          <Wordmark />
          <h1 className="display text-[40px] text-brand">Find a ride</h1>
        </div>
        <div className="sticky top-0 z-10 border-b border-line bg-paper/95 px-4 pb-3 pt-2 backdrop-blur">
          <FilterBar filters={filters} onChange={updateFilters} />
        </div>
        <div className="space-y-3 px-4 py-4">
          <RideList
            rides={visible}
            render={(r) => (
              <RideCard
                key={r.id}
                ride={r}
                isMine={mine.includes(r.id)}
                badge={joins[r.id] ? (joins[r.id].status === "accepted" ? "Going" : "Requested") : undefined}
                onSelect={() => openRide(r.id)}
              />
            )}
          />
          {visible.length === 0 && (
            <div className="py-10 text-center">
              <p className="display text-[26px] text-ink">No rides match</p>
              <p className="mt-1 font-serif italic">Try another filter, or post a request with the + button.</p>
            </div>
          )}
        </div>
      </div>
    );
  } else if (screen.name === "ride") {
    const ride = rideById(screen.id);
    content = (
      <RideDetail
        ride={ride}
        isMine={mine.includes(ride.id)}
        join={joins[ride.id]}
        requests={incoming[ride.id] ?? []}
        onBack={() => go({ name: "feed" })}
        onJoin={(seats) => requestToJoin(ride, seats)}
        onDecide={(qid, s) => decide(ride.id, qid, s)}
        onChat={() => go({ name: "chat", id: ride.id })}
      />
    );
  } else if (screen.name === "chat") {
    const ride = rideById(screen.id);
    content = (
      <Chat
        ride={ride}
        messages={messages[ride.id] ?? []}
        onBack={() => go({ name: "ride", id: ride.id })}
        onSend={(t) => send(ride.id, t)}
      />
    );
  } else if (screen.name === "post") {
    tab = "post";
    content = <PostForm onPost={postRide} />;
  } else if (screen.name === "mine") {
    tab = "mine";
    const going = rides.filter((r) => joins[r.id]?.status === "accepted");
    const requested = rides.filter((r) => joins[r.id]?.status === "pending");
    const hosting = rides.filter((r) => mine.includes(r.id));
    content = (
      <div className="px-4 pt-4">
        <h1 className="display text-[40px] text-brand">My rides</h1>
        {!going.length && !requested.length && !hosting.length && (
          <p className="mt-6 font-serif italic">Nothing yet. Request to join a ride, or post one with the + button.</p>
        )}
        <List title="Going" rides={going} onOpen={openRide} badge="Going" />
        <List title="Hosting" rides={hosting} onOpen={openRide} />
        <List title="Requested" rides={requested} onOpen={openRide} badge="Requested" />
      </div>
    );
  } else {
    tab = "chats";
    const open = rides.filter(
      (r) => joins[r.id]?.status === "accepted" || (incoming[r.id] ?? []).some((q) => q.status === "accepted"),
    );
    content = (
      <div className="px-4 pt-4">
        <h1 className="display text-[40px] text-brand">Chats</h1>
        {open.length === 0 && (
          <p className="mt-6 font-serif italic">A chat opens once you&apos;re accepted on a ride, or you accept someone on yours.</p>
        )}
        <ul className="mt-4 space-y-2">
          {open.map((r) => {
            const last = (messages[r.id] ?? []).at(-1);
            return (
              <li key={r.id}>
                <button
                  type="button"
                  onClick={() => go({ name: "chat", id: r.id })}
                  className="block w-full rounded-md bg-white p-3 text-left shadow-[0_1px_3px_rgba(0,0,0,0.12)]"
                >
                  <p className="display truncate text-[20px] text-ink">{r.destination}</p>
                  <p className="truncate text-[14px]">{last ? `${last.mine ? "You" : last.from}: ${last.text}` : "No messages yet"}</p>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    );
  }

  const tabs: { key: typeof tab; label: string; to: Screen }[] = [
    { key: "feed", label: "Rides", to: { name: "feed" } },
    { key: "mine", label: "My Rides", to: { name: "mine" } },
    { key: "post", label: "+", to: { name: "post" } },
    { key: "chats", label: "Chats", to: { name: "chats" } },
  ];

  return (
    <div className="relative flex h-full flex-col bg-paper text-text">
      {caption && (
        <div role="status" className="z-20 flex items-center gap-2 bg-gold px-4 py-2 text-[14px] font-semibold text-ink">
          <span aria-hidden className="h-2 w-2 animate-pulse rounded-full bg-brand" />
          {caption}
        </div>
      )}
      <div ref={scroller} className="flex-1 overflow-y-auto pb-6">
        {content}
      </div>

      {toast && (
        <div
          role="status"
          className="pointer-events-none absolute inset-x-4 bottom-20 z-30 rounded-md bg-ink px-4 py-3 text-center text-[15px] font-semibold text-white shadow-lg"
        >
          {toast}
        </div>
      )}

      {screen.name !== "chat" && (
        <nav aria-label="Demo app" className="grid grid-cols-4 items-end border-t border-line bg-white">
          {tabs.map((t) =>
            t.key === "post" ? (
              <div key={t.key} className="flex justify-center">
                <button
                  type="button"
                  aria-label="Post a ride"
                  onClick={() => go(t.to)}
                  className="-mt-5 mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-brand text-[28px] leading-none text-white shadow-[0_4px_12px_rgba(200,16,46,0.4)]"
                >
                  +
                </button>
              </div>
            ) : (
              <button
                key={t.key}
                type="button"
                onClick={() => go(t.to)}
                aria-current={tab === t.key ? "page" : undefined}
                className={`py-3 font-[family-name:var(--nf-display)] text-[13px] font-semibold uppercase tracking-[0.08em] ${
                  tab === t.key ? "text-brand" : "text-[#777]"
                }`}
              >
                {t.label}
              </button>
            ),
          )}
        </nav>
      )}
    </div>
  );
}

// ── pieces ─────────────────────────────────────────────────────

function List({ title, rides, onOpen, badge }: { title: string; rides: Ride[]; onOpen: (id: string) => void; badge?: string }) {
  if (!rides.length) return null;
  return (
    <section className="mt-6">
      <h2 className="display text-[22px] text-ink">{title}</h2>
      <div className="mt-2 space-y-3">
        {rides.map((r) => (
          <RideCard key={r.id} ride={r} isMine={!badge} badge={badge} onSelect={() => onOpen(r.id)} />
        ))}
      </div>
    </section>
  );
}

function BackBar({ label, onBack }: { label: string; onBack: () => void }) {
  return (
    <button type="button" onClick={onBack} className="btn text-[14px] text-brand-dark">
      ← {label}
    </button>
  );
}

function RideDetail({
  ride,
  isMine,
  join,
  requests,
  onBack,
  onJoin,
  onDecide,
  onChat,
}: {
  ride: Ride;
  isMine: boolean;
  join?: Join;
  requests: Incoming[];
  onBack: () => void;
  onJoin: (seats: number) => void;
  onDecide: (id: string, s: "accepted" | "declined") => void;
  onChat: () => void;
}) {
  const [seats, setSeats] = useState(1);
  const left = Math.max(0, ride.seats - ride.seats_filled);
  const isRequestPost = ride.kind === "request";
  const host = isMine ? "You" : `${ride.host?.full_name ?? "Host"}${ride.host?.class_year ? ` ${short(ride.host.class_year)}` : ""}`;
  const accepted = requests.filter((q) => q.status === "accepted");

  return (
    <div className="px-4 pt-4">
      <BackBar label="Back to rides" onBack={onBack} />
      <p className={`mt-3 font-[family-name:var(--nf-display)] text-[13px] font-semibold uppercase tracking-[0.12em] ${KIND_STYLES[ride.kind].label}`}>
        {KIND_LABELS[ride.kind]} <span className="text-line">/</span> <span className="text-text">{CATEGORY_LABELS[ride.category]}</span>
      </p>
      <h1 className="display mt-1 text-[34px] leading-none text-brand">{ride.destination}</h1>
      <p className="mt-1 font-serif italic">from {ride.origin}</p>

      <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-md bg-line">
        {[
          ["Leaving", formatWhen(ride.depart_at, ride.flexible_mins), true],
          [isRequestPost ? "Needs" : "Seats", seatsLine(ride), false],
          ["Cost", priceLine(ride) ?? (isRequestPost ? "Open to offers" : "—"), false],
          [isRequestPost ? "Posted by" : "Host", host, true],
        ].map(([k, v, wide]) => (
          <div key={String(k)} className={`bg-white px-3 py-2.5 ${wide ? "col-span-2" : ""}`}>
            <dt className="font-[family-name:var(--nf-display)] text-[11px] font-semibold uppercase tracking-[0.12em]">{k}</dt>
            <dd className="font-semibold text-ink">{v}</dd>
          </div>
        ))}
      </dl>
      {ride.notes && <p className="mt-3 border-l-4 border-line bg-white p-3 text-[15px] text-ink">{ride.notes}</p>}

      <div className="mt-6 space-y-3">
        {isMine ? (
          <>
            <h2 className="display text-[22px] text-ink">{isRequestPost ? "Driver offers" : "Requests"}</h2>
            {requests.length === 0 && <p className="font-serif italic">Waiting for requests… (one usually shows up in a few seconds)</p>}
            {requests.map((q) => (
              <div key={q.id} className="rounded-md bg-white p-3 shadow-[0_1px_3px_rgba(0,0,0,0.12)]">
                <p>
                  <strong className="text-ink">
                    {q.name} {short(q.year)}
                  </strong>
                  {!isRequestPost && ` · wants ${q.seats} seat`}
                </p>
                <p className="mt-1 text-[15px]">&ldquo;{q.note}&rdquo;</p>
                {q.status === "pending" ? (
                  <div className="mt-2 flex gap-2">
                    <button type="button" onClick={() => onDecide(q.id, "accepted")} className="btn bg-brand px-3 py-2 text-[14px] text-white">
                      Accept
                    </button>
                    <button type="button" onClick={() => onDecide(q.id, "declined")} className="btn border border-[#bbb] bg-white px-3 py-2 text-[14px] text-ink">
                      Decline
                    </button>
                  </div>
                ) : (
                  <p className="mt-2 text-[14px] font-semibold text-ink">{q.status === "accepted" ? "Accepted ✓" : "Declined"}</p>
                )}
              </div>
            ))}
            {accepted.length > 0 && (
              <button type="button" onClick={onChat} className="btn block w-full bg-brand py-3 text-center text-[16px] text-white">
                Open group chat →
              </button>
            )}
          </>
        ) : join?.status === "accepted" ? (
          <div className="border-l-4 border-slate bg-white p-3">
            <p>
              <strong className="text-ink">You&apos;re in!</strong> {host} accepted you.
            </p>
            <button type="button" onClick={onChat} className="btn mt-3 block w-full bg-brand py-3 text-center text-[16px] text-white">
              Open group chat →
            </button>
          </div>
        ) : join?.status === "pending" ? (
          <div className="border-l-4 border-gold bg-white p-3">
            <strong className="text-ink">Request sent.</strong> Waiting for {host} to accept…
          </div>
        ) : ride.status !== "open" ? (
          <div className="border-l-4 border-gold bg-white p-3">This ride is full.</div>
        ) : (
          <>
            <h2 className="display text-[22px] text-ink">{isRequestPost ? "Offer to drive" : "Request to join"}</h2>
            {!isRequestPost && left > 1 && (
              <div className="flex items-center gap-3">
                <span className="font-[family-name:var(--nf-display)] text-[13px] font-semibold uppercase tracking-[0.12em]">Seats</span>
                <Stepper value={seats} min={1} max={left} onChange={setSeats} />
              </div>
            )}
            <button type="button" onClick={() => onJoin(isRequestPost ? 1 : seats)} className="btn block w-full bg-brand py-3.5 text-center text-[17px] text-white">
              {isRequestPost ? "Offer to drive →" : "Send request →"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function Stepper({ value, min, max, onChange }: { value: number; min: number; max: number; onChange: (n: number) => void }) {
  return (
    <div className="flex w-36 items-center justify-between rounded-[3px] border border-[#bbb] bg-white">
      <button type="button" aria-label="Fewer" disabled={value <= min} onClick={() => onChange(value - 1)} className="px-4 py-2 text-[22px] text-brand disabled:text-[#ccc]">
        −
      </button>
      <span className="display text-[22px] text-ink">{value}</span>
      <button type="button" aria-label="More" disabled={value >= max} onClick={() => onChange(value + 1)} className="px-4 py-2 text-[22px] text-brand disabled:text-[#ccc]">
        +
      </button>
    </div>
  );
}

function Chat({ ride, messages, onBack, onSend }: { ride: Ride; messages: Message[]; onBack: () => void; onSend: (t: string) => void }) {
  const [draft, setDraft] = useState("");
  const bottom = useRef<HTMLDivElement>(null);
  // Scroll only the phone's own scroll area, never the surrounding web page.
  useEffect(() => {
    const box = bottom.current?.closest(".overflow-y-auto");
    if (box) box.scrollTop = box.scrollHeight;
  }, [messages.length]);
  const submit = () => {
    if (!draft.trim()) return;
    onSend(draft.trim());
    setDraft("");
  };
  return (
    <div className="flex min-h-full flex-col">
      <div className="border-b border-line px-4 pb-3 pt-4">
        <BackBar label="Ride details" onBack={onBack} />
        <p className="display mt-1 truncate text-[24px] text-brand">{ride.destination}</p>
        <p className="text-[13px]">
          {formatWhen(ride.depart_at, ride.flexible_mins)} · <span className="font-serif italic">private to the host and riders</span>
        </p>
      </div>
      <div className="flex-1 space-y-2 px-3 py-3">
        {messages.length === 0 && <p className="py-6 text-center font-serif italic">Say hi and sort out the pickup spot.</p>}
        {messages.map((m, i) => (
          <div key={i} className={`flex flex-col ${m.mine ? "items-end" : "items-start"}`}>
            {!m.mine && (
              <span className="mb-0.5 px-1 text-[12px] font-semibold text-ink">
                {m.from}
                {m.host && <span className="btn ml-1 bg-brand px-1 text-[9px] text-white">Host</span>}
              </span>
            )}
            <span className={`max-w-[80%] rounded-lg px-3 py-2 text-[15px] ${m.mine ? "bg-brand text-white" : "bg-white text-ink shadow-[0_1px_2px_rgba(0,0,0,0.1)]"}`}>
              {m.text}
            </span>
          </div>
        ))}
        <div ref={bottom} />
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="sticky bottom-0 flex gap-2 border-t border-line bg-white px-3 py-2"
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Message the group…"
          aria-label="Message"
          className="min-w-0 flex-1 rounded-[3px] border border-[#bbb] px-3 py-2.5 text-[16px] text-ink outline-none focus:border-brand"
        />
        <button type="submit" disabled={!draft.trim()} className="btn bg-brand px-4 text-[15px] text-white disabled:opacity-50">
          Send
        </button>
      </form>
    </div>
  );
}

const QUICK: { label: string; destination: string; category: RideCategory }[] = [
  { label: "CMH Airport", destination: "CMH – John Glenn Airport", category: "airport" },
  { label: "Columbus / OSU", destination: "Ohio State (Columbus)", category: "weekend" },
  { label: "Easton", destination: "Easton Town Center", category: "local" },
  { label: "Kroger Newark", destination: "Kroger – Newark", category: "local" },
];

const WHEN = [
  { label: "Tomorrow, 8 AM", days: 1, hour: 8 },
  { label: "Friday, 4 PM", days: ((5 - new Date().getDay() + 7) % 7) || 7, hour: 16 },
  { label: "Next week, 6 AM", days: 7, hour: 6 },
  { label: "Thanksgiving break", days: 16, hour: 10 },
];

function PostForm({ onPost }: { onPost: (r: Ride) => void }) {
  const [kind, setKind] = useState<RideKind>("split");
  const [category, setCategory] = useState<RideCategory>("airport");
  const [destination, setDestination] = useState("CMH – John Glenn Airport");
  const [when, setWhen] = useState(0);
  const [seats, setSeats] = useState(3);
  const [price, setPrice] = useState("60");
  const max = kind === "split" ? 3 : kind === "request" ? 4 : 7;
  const total = Number(price) || 0;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (destination.trim().length < 2) return;
    const w = WHEN[when];
    const t = new Date();
    t.setDate(t.getDate() + w.days);
    t.setHours(w.hour, 0, 0, 0);
    onPost({
      id: `mine-${Date.now()}`,
      host_id: "me",
      kind,
      category,
      origin: "Denison University",
      destination: destination.trim(),
      depart_at: t.toISOString(),
      flexible_mins: 30,
      seats: Math.min(seats, max),
      seats_filled: 0,
      price_per_seat: kind === "offer" ? total : null,
      est_total_cost: kind === "split" ? total : null,
      notes: null,
      status: "open",
      created_at: new Date().toISOString(),
      host: ME,
    });
  }

  const label = "font-[family-name:var(--nf-display)] text-[13px] font-semibold uppercase tracking-[0.12em] text-ink";
  const chip = (on: boolean) =>
    `btn border py-2.5 text-[14px] ${on ? "border-brand bg-brand text-white" : "border-[#bbb] bg-white text-ink"}`;

  return (
    <form onSubmit={submit} className="space-y-5 px-4 pt-4">
      <h1 className="display text-[40px] text-brand">Post a ride</h1>
      <fieldset>
        <legend className={label}>I want to…</legend>
        <div className="mt-1.5 grid grid-cols-3 gap-2">
          {(["offer", "request", "split"] as const).map((k) => (
            <button key={k} type="button" aria-pressed={kind === k} onClick={() => { setKind(k); setSeats((s) => Math.min(s, k === "split" ? 3 : k === "request" ? 4 : 7)); }} className={chip(kind === k)}>
              {k === "split" ? "Split Uber" : k === "offer" ? "Offer" : "Request"}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className={label}>Trip type</legend>
        <div className="mt-1.5 grid grid-cols-2 gap-2">
          {(Object.entries(CATEGORY_LABELS) as [RideCategory, string][]).map(([v, l]) => (
            <button key={v} type="button" aria-pressed={category === v} onClick={() => setCategory(v)} className={chip(category === v)}>
              {l}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="block">
        <span className={label}>To</span>
        <input value={destination} onChange={(e) => setDestination(e.target.value)} className="mt-1.5 w-full rounded-[3px] border border-[#bbb] bg-white px-3 py-2.5 text-[16px] text-ink outline-none focus:border-brand" />
      </label>
      <div className="-mt-2 flex flex-wrap gap-1.5">
        {QUICK.map((q) => (
          <button key={q.label} type="button" onClick={() => { setDestination(q.destination); setCategory(q.category); }} className="rounded-[3px] border border-line bg-white px-2 py-1 text-[13px] text-ink">
            {q.label}
          </button>
        ))}
      </div>
      <fieldset>
        <legend className={label}>Leaving</legend>
        <div className="mt-1.5 grid grid-cols-2 gap-2">
          {WHEN.map((w, i) => (
            <button key={w.label} type="button" aria-pressed={when === i} onClick={() => setWhen(i)} className={chip(when === i)}>
              {w.label}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="flex items-end gap-4">
        <div>
          <span className={label}>{kind === "offer" ? "Empty seats" : kind === "request" ? "Seats needed" : "Spots for others"}</span>
          <div className="mt-1.5">
            <Stepper value={Math.min(seats, max)} min={1} max={max} onChange={setSeats} />
          </div>
        </div>
        {kind !== "request" && (
          <label className="block flex-1">
            <span className={label}>{kind === "offer" ? "$ per seat" : "Total fare $"}</span>
            <input inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value.replace(/[^\d.]/g, ""))} className="mt-1.5 w-full rounded-[3px] border border-[#bbb] bg-white px-3 py-2.5 text-[16px] text-ink outline-none focus:border-brand" />
          </label>
        )}
      </div>
      {kind === "split" && total > 0 && (
        <p className="-mt-2 font-serif text-[15px] italic">
          About <strong className="not-italic text-ink">${Math.ceil(total / (Math.min(seats, max) + 1))} each</strong> once the car fills (you + {Math.min(seats, max)}).
        </p>
      )}
      <button type="submit" className="btn block w-full bg-brand py-3.5 text-[17px] text-white">
        Post it →
      </button>
    </form>
  );
}
