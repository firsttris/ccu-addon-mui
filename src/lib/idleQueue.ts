// Work that can wait, done a few pieces at a time whenever the browser is
// idle, in the order it was added

const BATCH = 6;
const FALLBACK_MS = 60;

// Safari has no requestIdleCallback
const whenIdle = (run: () => void) =>
  typeof requestIdleCallback === 'function' ? requestIdleCallback(run) : setTimeout(run, FALLBACK_MS);

const queue = new Set<() => void>();
let scheduled = false;

const schedule = () => {
  if (scheduled || queue.size === 0) return;
  scheduled = true;
  whenIdle(() => {
    scheduled = false;
    for (const job of [...queue].slice(0, BATCH)) {
      queue.delete(job);
      job();
    }
    schedule();
  });
};

// Returns how to take it back
export const addIdleJob = (job: () => void) => {
  queue.add(job);
  schedule();
  return () => {
    queue.delete(job);
  };
};
