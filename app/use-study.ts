import { useCallback, useEffect, useRef, useState } from 'react';
import { localStudy, STUDY_KEY } from '../lib/local-study';
import { compactState, initialState, StudyError } from '../lib/study';
import type { CompactPublicState, StudyAction, StudyState } from '../lib/types';

export function useStudy() {
  const [state, setState] = useState<CompactPublicState | null>(null);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(0);
  const current = useRef<CompactPublicState | null>(null);
  const clientId = useRef('');
  const channel = useRef<BroadcastChannel | null>(null);

  const accept = useCallback((record: StudyState, now: number) => {
    if (current.current && record.revision < current.current.revision) return;
    const view = compactState(record, clientId.current, now);
    current.current = view;
    setState(view);
  }, []);

  const refresh = useCallback(async () => {
    try {
      accept(await localStudy.read(), Date.now());
      setError('');
    } catch (cause) {
      if (!current.current) accept(initialState(), Date.now());
      setError(cause instanceof Error ? cause.message : 'Browser storage is unavailable.');
    }
  }, [accept]);

  const act = useCallback(async (action: StudyAction, { background = false } = {}) => {
    if (!clientId.current) return false;
    const token = current.current?.activeAttempt?.controlToken;
    if (!background) setPending(count => count + 1);
    try {
      const updated = await localStudy.act(action, clientId.current, Date.now(), token);
      accept(updated, Date.now());
      channel.current?.postMessage('updated');
      setError('');
      return true;
    } catch (cause) {
      if (cause instanceof StudyError && cause.code === 'CONTROL_CONFLICT') await refresh();
      if (!background || !(cause instanceof StudyError)) {
        setError(cause instanceof Error ? cause.message : 'This change could not be saved in this browser.');
      }
      return false;
    } finally {
      if (!background) setPending(count => count - 1);
    }
  }, [accept, refresh]);

  useEffect(() => {
    clientId.current = crypto.randomUUID();
    void refresh();
    if (typeof BroadcastChannel !== 'undefined') {
      channel.current = new BroadcastChannel(STUDY_KEY);
      channel.current.onmessage = () => void refresh();
    }
    const pause = () => {
      const attempt = current.current?.activeAttempt;
      if (document.hidden && attempt?.running && attempt.controlToken) void act({ type: 'pause' }, { background: true });
    };
    const heartbeat = window.setInterval(() => {
      const attempt = current.current?.activeAttempt;
      if (!document.hidden && attempt?.running && attempt.controlToken) void act({ type: 'heartbeat' }, { background: true });
    }, 10_000);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', pause);
    return () => {
      window.clearInterval(heartbeat);
      channel.current?.close();
      channel.current = null;
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', pause);
    };
  }, [act, refresh]);

  return { state, error, pending, act, refresh, receivedAt: state?.serverNow ?? 0, readState: () => current.current };
}