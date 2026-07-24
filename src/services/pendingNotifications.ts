import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { Alert, AppState, Platform } from 'react-native';
import { getActaCounts } from './actasStorage';
import { getNetworkStatus } from './network';

const CHANNEL_ID = 'medina-pending-uploads';
const LAST_NOTIFY_KEY = '@medina/last_pending_notify_v1';
const PERMISSION_ASKED_KEY = '@medina/notif_permission_asked_v1';
const THROTTLE_MS = 10 * 60 * 1000;

type LastNotify = {
  at: number;
  pending: number;
};

type NotificationsModule = typeof import('expo-notifications');

/**
 * Expo Go (Android SDK 53+) no permite notificaciones en la bandeja del sistema.
 * Sí funcionan en development build (`npx expo run:android`) y en la app instalada.
 */
export function isExpoGo(): boolean {
  return Constants.appOwnership === 'expo';
}

export function supportsSystemNotifications(): boolean {
  return !isExpoGo();
}

let notificationsModule: NotificationsModule | null | undefined;
let handlerConfigured = false;

async function loadNotifications(): Promise<NotificationsModule | null> {
  if (isExpoGo()) return null;
  if (notificationsModule !== undefined) return notificationsModule;

  try {
    const mod = await import('expo-notifications');
    if (!handlerConfigured) {
      // Mostrar también con la app abierta (banner / bandeja).
      mod.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowBanner: true,
          shouldShowList: true,
          shouldPlaySound: true,
          shouldSetBadge: true,
        }),
      });
      handlerConfigured = true;
    }
    notificationsModule = mod;
    return mod;
  } catch (err) {
    console.warn('expo-notifications no disponible:', err);
    notificationsModule = null;
    return null;
  }
}

async function ensureAndroidChannel(Notifications: NotificationsModule) {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Actas pendientes',
    description: 'Avisos cuando hay actas por subir al servidor',
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: '#07324F',
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    bypassDnd: false,
    enableVibrate: true,
    showBadge: true,
  });
}

async function markPermissionAsked() {
  await AsyncStorage.setItem(PERMISSION_ASKED_KEY, '1');
}

export async function wasNotificationPermissionAsked(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(PERMISSION_ASKED_KEY)) === '1';
  } catch {
    return false;
  }
}

/**
 * Pide permiso de notificaciones (bandeja del sistema) la primera vez.
 * Si el usuario ya respondió, no vuelve a preguntar; el SO recuerda el permiso.
 */
export async function requestNotificationPermissionOnFirstLaunch(): Promise<boolean> {
  if (isExpoGo()) {
    // En Expo Go no hay bandeja; no molestamos con diálogo del sistema.
    await markPermissionAsked();
    return false;
  }

  const Notifications = await loadNotifications();
  if (!Notifications) {
    await markPermissionAsked();
    return false;
  }

  await ensureAndroidChannel(Notifications);

  const current = await Notifications.getPermissionsAsync();
  const alreadyGranted =
    current.granted ||
    current.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;

  if (alreadyGranted) {
    await markPermissionAsked();
    return true;
  }

  const askedBefore = await wasNotificationPermissionAsked();
  // Si ya se preguntó y negó, no insistimos en cada arranque.
  if (askedBefore && current.status === 'denied') {
    return false;
  }

  const requested = await Notifications.requestPermissionsAsync({
    ios: {
      allowAlert: true,
      allowBadge: true,
      allowSound: true,
    },
  });
  await markPermissionAsked();

  return (
    requested.granted ||
    requested.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL
  );
}

export async function ensureNotificationPermissions(): Promise<boolean> {
  return requestNotificationPermissionOnFirstLaunch();
}

async function readLastNotify(): Promise<LastNotify | null> {
  try {
    const raw = await AsyncStorage.getItem(LAST_NOTIFY_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as LastNotify;
  } catch {
    return null;
  }
}

async function writeLastNotify(pending: number) {
  const payload: LastNotify = { at: Date.now(), pending };
  await AsyncStorage.setItem(LAST_NOTIFY_KEY, JSON.stringify(payload));
}

function buildMessage(pending: number) {
  const title = 'Actas pendientes de subir';
  const body =
    pending === 1
      ? 'Tienes 1 acta en espera. Abre Medina y súbela al servidor.'
      : `Tienes ${pending} actas en espera. Abre Medina y súbelas al servidor.`;
  return { title, body };
}

let alertOpen = false;

function showInAppAlert(pending: number, onOpenPending?: () => void) {
  if (alertOpen) return;
  // Si está en segundo plano, el Alert no se ve; solo usamos esto en Expo Go / sin permiso.
  if (AppState.currentState !== 'active') return;

  alertOpen = true;
  const { title, body } = buildMessage(pending);
  Alert.alert(title, body, [
    {
      text: 'Más tarde',
      style: 'cancel',
      onPress: () => {
        alertOpen = false;
      },
    },
    {
      text: 'Ver pendientes',
      onPress: () => {
        alertOpen = false;
        onOpenPending?.();
      },
    },
  ]);
}

type NotifyOptions = {
  force?: boolean;
  onOpenPending?: () => void;
};

/**
 * Con conexión + actas pendientes → notificación en la bandeja del sistema
 * (estilo WhatsApp/YouTube) si hay development build / APK.
 */
export async function maybeNotifyPendingUploads(
  options?: NotifyOptions,
): Promise<void> {
  try {
    const network = await getNetworkStatus();
    if (!network.isOnline) return;

    const { pending } = await getActaCounts();
    if (pending <= 0) return;

    if (!options?.force) {
      const last = await readLastNotify();
      if (last && last.pending === pending && Date.now() - last.at < THROTTLE_MS) {
        return;
      }
    }

    const Notifications = await loadNotifications();
    const { title, body } = buildMessage(pending);

    if (!Notifications) {
      // Expo Go: no hay bandeja; aviso solo si la app está abierta.
      showInAppAlert(pending, options?.onOpenPending);
      await writeLastNotify(pending);
      return;
    }

    const allowed = await requestNotificationPermissionOnFirstLaunch();
    if (!allowed) {
      showInAppAlert(pending, options?.onOpenPending);
      await writeLastNotify(pending);
      return;
    }

    await ensureAndroidChannel(Notifications);

    // trigger: null = mostrar ya → aparece en la bandeja aunque la app esté en segundo plano.
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: true,
        priority: Notifications.AndroidNotificationPriority.HIGH,
        data: { type: 'pending_uploads', pending },
        ...(Platform.OS === 'android' ? { channelId: CHANNEL_ID } : {}),
      },
      trigger: null,
    });

    await writeLastNotify(pending);
  } catch (err) {
    console.warn('No se pudo avisar de pendientes:', err);
  }
}

export async function subscribePendingNotificationResponse(
  onOpenPending: () => void,
): Promise<() => void> {
  const Notifications = await loadNotifications();
  if (!Notifications) return () => undefined;

  const sub = Notifications.addNotificationResponseReceivedListener((response) => {
    const data = response.notification.request.content.data as {
      type?: string;
    };
    if (data?.type === 'pending_uploads') {
      onOpenPending();
    }
  });

  return () => sub.remove();
}
