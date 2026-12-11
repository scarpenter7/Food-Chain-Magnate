// The game's own site as the online test opens it: the same account and game as on Firebase, but over a store kept
// by the test itself (test/online.mts), reached through functions the test gives the page.
import { Account } from '../../net/src/account';
import type { Tree } from '../../net/src/tree';

type Bridge = (op: string, args: unknown[]) => Promise<unknown>;
const w = window as unknown as { __tree: Bridge; __treeCb?: (id: number, v: unknown) => void; __uid: string };
const callbacks = new Map<number, (v: unknown) => void>();
let n = 0;
w.__treeCb = (id, v) => callbacks.get(id)?.(v);
const call = (op: string, ...args: unknown[]) => w.__tree(op, args);

const tree: Tree = {
  offset: () => 0,
  set: (path, value) => call('set', path, value) as Promise<void>,
  update: (path, values) => call('update', path, values) as Promise<void>,
  get: (path) => call('get', path),
  watch: (path, fn) => {
    const id = ++n;
    callbacks.set(id, fn);
    void call('watch', path, id);
    return () => { callbacks.delete(id); void call('unwatch', id); };
  },
  // Read, decide here, and write only if nothing changed meanwhile; otherwise try again.
  transact: async (path, fn) => {
    for (let i = 0; i < 20; i++) {
      const now = await call('get', path);
      const next = fn(now);
      if (next === undefined) return false;
      if (await call('swap', path, now, next)) return true;
    }
    return false;
  },
  dropOnLeave: (path) => call('drop', path) as Promise<void>,
  online: (fn) => { setTimeout(() => fn(true), 5); return () => {}; },
  newKey: () => `k${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`,
};

(globalThis as { fcmOnline?: Account }).fcmOnline = new Account(tree, Promise.resolve(w.__uid));
await import('../src/main');
