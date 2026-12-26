/** On touch screens the wet streak follows the scroll: the row in the middle is wet. */
export function startAudience(section: HTMLElement) {
  if (matchMedia("(hover: hover)").matches) return () => {};
  const rows = section.querySelectorAll<HTMLElement>("li");
  const observer = new IntersectionObserver(
    (entries) => {
      for (const e of entries) (e.target as HTMLElement).dataset.wet = String(e.isIntersecting);
    },
    { rootMargin: "-46% 0px -46% 0px" },
  );
  for (const r of rows) observer.observe(r);
  return () => {
    observer.disconnect();
    for (const r of rows) delete r.dataset.wet;
  };
}
