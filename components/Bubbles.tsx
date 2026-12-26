import { bubble } from "@/lib/floats";

/** left %, size px, seconds, delay: fixed, so the server and the browser agree. */
const rising = [
  [4, 18, 9, 0], [11, 30, 12, 5], [18, 12, 7, 2], [27, 22, 10, 7], [36, 14, 8, 4], [44, 26, 13, 1], [53, 12, 7, 6],
  [61, 20, 9, 3], [69, 32, 14, 8], [77, 14, 8, 0.5], [85, 24, 11, 4.5], [93, 16, 9, 6.5],
] as const;

/** Soap bubbles rising through a scene. CSS only; none with reduced motion. */
export function Bubbles() {
  return (
    <div className="bubbles" aria-hidden="true">
      {rising.map(([x, size, seconds, delay]) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={x}
          src={bubble}
          alt=""
          width={size}
          height={size}
          style={{ left: `${x}%`, animationDuration: `${seconds}s`, animationDelay: `${-delay}s` }}
        />
      ))}
    </div>
  );
}
