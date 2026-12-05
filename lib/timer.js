// Records when each API call started and finished, relative to the request.
export function createTimer() {
  const t0 = performance.now();
  const steps = [];
  return {
    now: () => performance.now() - t0,
    record: (name, start, end) => steps.push({ name, start: Math.round(start), ms: Math.round(end - start) }),
    steps,
    total: () => Math.round(performance.now() - t0),
  };
}

// Per-instance counters, used to tell cold starts from warm requests.
const bootedAt = Date.now();
let invocations = 0;
export function instanceInfo() {
  invocations += 1;
  return { invocation: invocations, cold: invocations === 1, instanceAgeSec: Math.round((Date.now() - bootedAt) / 1000) };
}
