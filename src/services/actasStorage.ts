import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ActaCounts, ActaRecord, ActaSyncStatus } from '../types/actas';

const ACTAS_INDEX_KEY = '@medina/actas_index_v2';
const ACTA_PREFIX = '@medina/acta_v2:';
/** Clave antigua (una sola fila gigante) — se limpia al migrar. */
const LEGACY_ACTAS_KEY = '@medina/actas';

function actaKey(id: string) {
  return `${ACTA_PREFIX}${id}`;
}

/** Quita strings enormes (data URIs / basura) de un registro. */
function sanitizeRecord(record: ActaRecord): ActaRecord {
  const scrub = (value: unknown): unknown => {
    if (typeof value === 'string') {
      if (value.startsWith('data:') && value.length > 200) return '';
      if (value.length > 4000) return value.slice(0, 4000);
      return value;
    }
    if (Array.isArray(value)) return value.map(scrub);
    if (value && typeof value === 'object') {
      const out: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
        out[k] = scrub(v);
      }
      return out;
    }
    return value;
  };

  return {
    ...record,
    data: scrub(record.data) as Record<string, unknown>,
    apiDatos: record.apiDatos
      ? (scrub(record.apiDatos) as Record<string, string>)
      : undefined,
    attachments: {
      pdfUri:
        record.attachments?.pdfUri &&
        record.attachments.pdfUri.length < 800 &&
        !record.attachments.pdfUri.startsWith('data:')
          ? record.attachments.pdfUri
          : undefined,
      pdfFileName: record.attachments?.pdfFileName,
      reciboPublicoUri:
        record.attachments?.reciboPublicoUri &&
        record.attachments.reciboPublicoUri.length < 800 &&
        !record.attachments.reciboPublicoUri.startsWith('data:')
          ? record.attachments.reciboPublicoUri
          : undefined,
    },
  };
}

async function readIndex(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(ACTAS_INDEX_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as string[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeIndex(ids: string[]): Promise<void> {
  await AsyncStorage.setItem(ACTAS_INDEX_KEY, JSON.stringify(ids));
}

/** Elimina el blob legacy que provoca CursorWindow. */
async function purgeLegacyStore(): Promise<void> {
  try {
    await AsyncStorage.removeItem(LEGACY_ACTAS_KEY);
  } catch {
    // ignore
  }
}

export async function getActas(): Promise<ActaRecord[]> {
  await purgeLegacyStore();

  const ids = await readIndex();
  if (ids.length === 0) return [];

  const keys = ids.map(actaKey);
  let pairs: readonly [string, string | null][];
  try {
    pairs = await AsyncStorage.multiGet(keys);
  } catch {
    // Índice corrupto / filas viejas: reset
    await AsyncStorage.multiRemove(keys).catch(() => undefined);
    await writeIndex([]);
    return [];
  }

  const actas: ActaRecord[] = [];
  const validIds: string[] = [];

  for (const [key, raw] of pairs) {
    if (!raw) continue;
    try {
      const parsed = sanitizeRecord(JSON.parse(raw) as ActaRecord);
      if (parsed?.id) {
        actas.push(parsed);
        validIds.push(parsed.id);
      }
    } catch {
      await AsyncStorage.removeItem(key).catch(() => undefined);
    }
  }

  if (validIds.length !== ids.length) {
    await writeIndex(validIds);
  }

  return actas.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function saveActas(actas: ActaRecord[]): Promise<void> {
  await purgeLegacyStore();
  const sanitized = actas.map(sanitizeRecord);
  const ids = sanitized.map((a) => a.id);

  const ops: [string, string][] = sanitized.map((a) => [actaKey(a.id), JSON.stringify(a)]);
  await AsyncStorage.multiSet([[ACTAS_INDEX_KEY, JSON.stringify(ids)], ...ops]);
}

export async function getActaById(id: string): Promise<ActaRecord | null> {
  try {
    const raw = await AsyncStorage.getItem(actaKey(id));
    if (!raw) return null;
    return sanitizeRecord(JSON.parse(raw) as ActaRecord);
  } catch {
    return null;
  }
}

export async function upsertActa(record: ActaRecord): Promise<void> {
  await purgeLegacyStore();

  const existing = await getActaById(record.id);
  const withCreated: ActaRecord = {
    ...record,
    createdAt: existing?.createdAt || record.createdAt,
  };

  const clean = sanitizeRecord(withCreated);
  const payload = JSON.stringify(clean);

  // Defensa: si aún fuera enorme, no guardar el form completo
  if (payload.length > 900_000) {
    const minimal: ActaRecord = {
      ...clean,
      data: {
        actaNumero: (clean.data as { actaNumero?: string }).actaNumero,
        viviendaNumero: (clean.data as { viviendaNumero?: string }).viviendaNumero,
        pacNumero: (clean.data as { pacNumero?: string }).pacNumero,
        energia: (clean.data as { energia?: string }).energia,
        actaGenerada: (clean.data as { actaGenerada?: boolean }).actaGenerada,
      },
      apiDatos: clean.apiDatos,
    };
    await AsyncStorage.setItem(actaKey(minimal.id), JSON.stringify(minimal));
  } else {
    await AsyncStorage.setItem(actaKey(clean.id), payload);
  }

  const ids = await readIndex();
  if (!ids.includes(clean.id)) {
    ids.unshift(clean.id);
    await writeIndex(ids);
  }
}

export async function deleteActa(id: string): Promise<void> {
  await AsyncStorage.removeItem(actaKey(id)).catch(() => undefined);
  const ids = await readIndex();
  await writeIndex(ids.filter((x) => x !== id));
}

export async function markActaSynced(id: string): Promise<void> {
  const existing = await getActaById(id);
  if (!existing) return;
  await upsertActa({
    ...existing,
    syncStatus: 'synced',
    updatedAt: new Date().toISOString(),
  });
}

export async function getActaCounts(): Promise<ActaCounts> {
  const actas = await getActas();
  return {
    pending: actas.filter((a) => a.syncStatus === 'pending').length,
    synced: actas.filter((a) => a.syncStatus === 'synced').length,
  };
}

export async function getActasByStatus(status: ActaSyncStatus): Promise<ActaRecord[]> {
  const actas = await getActas();
  return actas
    .filter((a) => a.syncStatus === status)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}
