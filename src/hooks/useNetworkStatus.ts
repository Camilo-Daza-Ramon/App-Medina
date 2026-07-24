import { useEffect, useState } from 'react';
import {
  getNetworkStatus,
  subscribeNetworkStatus,
  type NetworkStatus,
} from '../services/network';

const INITIAL: NetworkStatus = { isOnline: true, type: null };

/** Estado de red en vivo (WiFi / datos / sin conexión). */
export function useNetworkStatus(): NetworkStatus {
  const [status, setStatus] = useState<NetworkStatus>(INITIAL);

  useEffect(() => {
    let active = true;
    void getNetworkStatus().then((s) => {
      if (active) setStatus(s);
    });
    const unsubscribe = subscribeNetworkStatus((s) => {
      if (active) setStatus(s);
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return status;
}
