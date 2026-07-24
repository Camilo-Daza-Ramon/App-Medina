import { useEffect, useRef } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import { subscribeNetworkStatus } from '../services/network';
import { maybeNotifyPendingUploads } from '../services/pendingNotifications';

type Options = {
  enabled: boolean;
  onOpenPending?: () => void;
};

/**
 * Cuando el dispositivo recupera conexión (o la app vuelve al frente online),
 * avisa si hay actas pendientes de subir.
 */
export function usePendingUploadNotifications({
  enabled,
  onOpenPending,
}: Options) {
  const wasOnlineRef = useRef<boolean | null>(null);
  const onOpenPendingRef = useRef(onOpenPending);
  onOpenPendingRef.current = onOpenPending;

  useEffect(() => {
    if (!enabled) return;

    const notify = (force?: boolean) => {
      void maybeNotifyPendingUploads({
        force,
        onOpenPending: () => onOpenPendingRef.current?.(),
      });
    };

    const onNetwork = (status: { isOnline: boolean }) => {
      const wasOnline = wasOnlineRef.current;
      wasOnlineRef.current = status.isOnline;

      if (status.isOnline && wasOnline === false) {
        notify(true);
        return;
      }
      if (status.isOnline && wasOnline === null) {
        notify(false);
      }
    };

    const unsubscribe = subscribeNetworkStatus(onNetwork);

    const onAppState = (next: AppStateStatus) => {
      if (next === 'active' && wasOnlineRef.current) {
        notify(false);
      }
    };
    const appSub = AppState.addEventListener('change', onAppState);

    return () => {
      unsubscribe();
      appSub.remove();
    };
  }, [enabled]);
}
