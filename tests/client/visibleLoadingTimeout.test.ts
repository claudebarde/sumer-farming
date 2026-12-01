import { EventEmitter } from "node:events";
import { afterEach, expect, it, vi } from "vitest";
import { visibleLoadingTimeout } from "../../src/client/game/visibleLoadingTimeout";
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
it.each([false, true])("counts only visible time, including hidden startup=%s", hidden => {
  vi.useFakeTimers();
  const events = new EventEmitter();
  const document = { hidden, addEventListener: events.on.bind(events), removeEventListener: events.off.bind(events) };
  vi.stubGlobal("document", document);
  const notify = vi.fn();
  const stop = visibleLoadingTimeout(notify);
  if (!hidden) vi.advanceTimersByTime(5000);
  document.hidden = true; events.emit("visibilitychange");
  vi.advanceTimersByTime(300_000); expect(notify).not.toHaveBeenCalled();
  document.hidden = false; events.emit("visibilitychange");
  vi.advanceTimersByTime(hidden ? 19999 : 14999); expect(notify).not.toHaveBeenCalled();
  vi.advanceTimersByTime(1); expect(notify).toHaveBeenCalledOnce();
  stop(); expect(events.listenerCount("visibilitychange")).toBe(0);
});
