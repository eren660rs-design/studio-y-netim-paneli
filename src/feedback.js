// Bildirim (toast) ve onay penceresi için küçük, global bir depo.
// React dışındaki yardımcılar da (runAction, confirmDelete) kullanabilsin diye modül seviyesinde tutulur;
// ekranda gösterimi components/FeedbackHost.jsx yapar.
import { useSyncExternalStore } from 'react';

let state = { toasts: [], confirm: null };
const listeners = new Set();

function setState(patch) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

export function useFeedback() {
  return useSyncExternalStore(
    (l) => { listeners.add(l); return () => listeners.delete(l); },
    () => state,
  );
}

let nextId = 1;
// type: 'success' | 'error'
export function toast(message, type = 'success') {
  const id = nextId++;
  setState({ toasts: [...state.toasts, { id, message, type }] });
  setTimeout(() => dismissToast(id), type === 'error' ? 6000 : 3500);
}

export function dismissToast(id) {
  setState({ toasts: state.toasts.filter((t) => t.id !== id) });
}

// Kullanım: if (!(await askConfirm({ title, message }))) return;
export function askConfirm({ title, message, confirmLabel = 'Sil' }) {
  return new Promise((resolve) => {
    setState({ confirm: { title, message, confirmLabel, resolve } });
  });
}

export function answerConfirm(value) {
  state.confirm?.resolve(value);
  setState({ confirm: null });
}
