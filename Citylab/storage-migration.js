// HH2 14.2: one-time local namespace migration. Never send data over the network.
(() => {
  const previous = 'hnco'; // Read-only compatibility with old browser saves and map codes.
  const current = 'smcity.hh2.engine';
  const marker = current + '.namespaceMigrated.v1';
  const suffixes = ['.prefs', '.local.prefs', '.keys', '-induction-v1', '-campaign-v1', '-campaign-v1.bak', '-saves-v1', '-drafts-v2', '-answers-v2', '.audio', '.muted', '-bench-open-v1', '-proving-open-v1', '.local.autoquality2', '.local.autoquality', '.autoquality', '-autosave-v2', '.drivingSide', '.language'];
  globalThis.__HH2NormalizeLegacyMapCode = value => {
    const prefix = previous.toUpperCase();
    return value.startsWith(prefix) && /^\d+\./.test(value.slice(prefix.length))
      ? 'HH2MAP' + value.slice(prefix.length) : value;
  };
  // Preserve the existing region override if a previous host provided it.
  const oldRegion = globalThis['__' + previous.toUpperCase() + '_REGION__'];
  if (globalThis.__HH2_REGION__ == null && oldRegion != null) globalThis.__HH2_REGION__ = oldRegion;
  function copy(storage, suffix) {
    const from = previous + suffix, to = current + suffix;
    if (storage.getItem(to) !== null) return;
    const value = storage.getItem(from);
    if (value === null) return;
    storage.setItem(to, value);
    if (storage.getItem(to) !== value) throw new Error('HH2 storage migration verification failed');
  }
  try {
    const storage = globalThis.localStorage;
    if (storage.getItem(marker) !== '1') {
      for (const suffix of suffixes) copy(storage, suffix);
      storage.setItem(marker, '1');
    }
  } catch (error) {
    // Old keys are kept untouched. A quota or privacy error must not erase a save.
    console.warn('[HH2] Local save migration incomplete; old data preserved.', error);
  }
  try { copy(globalThis.sessionStorage, '-gl-restart'); } catch {}
})();
