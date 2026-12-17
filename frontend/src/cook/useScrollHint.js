import { useEffect, useRef, useState } from "react";

/**
 * Returns `[ref, overflowing]`: attach `ref` to a scrolling box, and
 * `overflowing` is true while its content is taller than the box.
 * Re-checks when the box resizes or `content` changes.
 */
export function useScrollHint(content) {
  const ref = useRef(null);
  const [overflowing, setOverflowing] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => setOverflowing(el.scrollHeight > el.clientHeight);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [content]);
  return [ref, overflowing];
}
