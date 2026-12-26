type Item = { src: string; className: string };

/** A few still pictures drifting slowly beside a scene's content (CSS only). */
export function Floating({ items }: { items: Item[] }) {
  return (
    <div className="floats" aria-hidden="true">
      {items.map((it, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={i} src={it.src} alt="" loading="lazy" draggable={false} className={`float drift ${it.className}`} style={{ animationDuration: `${7 + i * 1.6}s`, animationDelay: `${-i * 2.3}s` }} />
      ))}
    </div>
  );
}
