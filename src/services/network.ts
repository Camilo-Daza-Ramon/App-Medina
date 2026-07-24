import NetInfo, { type NetInfoState } from '@react-native-community/netinfo';

export type NetworkStatus = {
  isOnline: boolean;
  type: string | null;
};

function fromState(state: NetInfoState): NetworkStatus {
  const reachable = state.isInternetReachable;
  const connected = state.isConnected === true;
  // isInternetReachable puede ser null mientras se valida; si hay conexión asumimos online.
  const isOnline = connected && reachable !== false;
  return {
    isOnline,
    type: state.type ?? null,
  };
}

export async function getNetworkStatus(): Promise<NetworkStatus> {
  const state = await NetInfo.fetch();
  return fromState(state);
}

export function subscribeNetworkStatus(
  listener: (status: NetworkStatus) => void,
): () => void {
  return NetInfo.addEventListener((state) => {
    listener(fromState(state));
  });
}
