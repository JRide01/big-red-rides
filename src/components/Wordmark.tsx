/** The app's own wordmark: a solid block with condensed caps, in Denison's colors. */
export function Wordmark({ size = "md", inverted = false }: { size?: "md" | "lg"; inverted?: boolean }) {
  const text = size === "lg" ? "text-[30px] px-4 py-2" : "text-[22px] px-3 py-1.5";
  const color = inverted ? "bg-white text-brand" : "bg-brand text-white";
  return (
    <span className={`display inline-block ${color} ${text}`} style={{ letterSpacing: "0.1em" }}>
      Big Red Rides
    </span>
  );
}
