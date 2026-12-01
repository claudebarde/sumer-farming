/** Background throttling is not evidence of a failed startup. */
export const visibleLoadingTimeout = (notify: () => void, duration = 20_000) => {
  let remaining = duration;
  let started = performance.now();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const pause = () => {
    if (timer === undefined) return;
    clearTimeout(timer);
    timer = undefined;
    remaining = Math.max(0, remaining - (performance.now() - started));
  };
  const resume = () => {
    if (timer !== undefined || document.hidden) return;
    started = performance.now();
    timer = setTimeout(notify, remaining);
  };
  const visibility = () => { if (document.hidden) pause(); else resume(); };
  document.addEventListener("visibilitychange", visibility);
  resume();
  return () => { pause(); document.removeEventListener("visibilitychange", visibility); };
};
