"use client";

import { useState } from "react";
import { inputClass } from "@/components/ui";
import { addComment, deleteComment, type RideDetail } from "@/lib/ride-detail";
import { SectionTitle, personName, timeAgo } from "./shared";

/** Public questions and answers on a ride, visible to every signed-in student. */
export function Comments({ detail, onChange }: { detail: RideDetail; onChange: () => void }) {
  const { ride, me, comments } = detail;
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function post(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    setBusy(true);
    setError(null);
    try {
      await addComment(ride.id, me!, body);
      setBody("");
      onChange();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    setError(null);
    try {
      await deleteComment(id);
      onChange();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <section className="space-y-3">
      <SectionTitle>Questions ({comments.length})</SectionTitle>
      {comments.length === 0 && (
        <p className="font-serif text-[15px] italic">No questions yet. Ask about luggage, pickup spots, timing…</p>
      )}
      <ul className="space-y-3">
        {comments.map((c) => (
          <li key={c.id} className="border-b border-line pb-3">
            <div className="flex items-baseline justify-between gap-2 text-[14px]">
              <span>
                <strong className="text-ink">{personName(c.author)}</strong>
                {c.author_id === ride.host_id && (
                  <span className="btn ml-2 bg-brand px-1.5 py-0.5 text-[11px] text-white">Host</span>
                )}
              </span>
              <span>{timeAgo(c.created_at)}</span>
            </div>
            <p className="mt-1 whitespace-pre-line text-[15px] text-ink">{c.body}</p>
            {c.author_id === me && (
              <button
                type="button"
                onClick={() => remove(c.id)}
                className="mt-1 text-[13px] text-brand-dark underline underline-offset-2"
              >
                Delete
              </button>
            )}
          </li>
        ))}
      </ul>

      <form onSubmit={post} className="space-y-2">
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={2}
          maxLength={1000}
          placeholder="Ask a question or reply…"
          className={`${inputClass} resize-none`}
        />
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={busy || !body.trim()}
            className="btn bg-brand px-4 py-2 text-[14px] text-white hover:bg-brand-dark disabled:opacity-50"
          >
            {busy ? "Posting…" : "Post"}
          </button>
        </div>
      </form>
      {error && <p className="border-l-4 border-brand bg-white p-3 text-[15px] text-brand-dark">{error}</p>}
    </section>
  );
}
