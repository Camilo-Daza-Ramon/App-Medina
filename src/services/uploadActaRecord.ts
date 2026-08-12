import * as FileSystem from 'expo-file-system/legacy';
import type { ActaRecord } from '../types/actas';
import { markActaSynced } from './actasStorage';
import { uploadHogarActaPayload } from './hogaresUpload';
import { uploadPacActaPayload } from './pacUpload';

function asStringRecord(value: unknown): Record<string, string> | null {
  if (!value || typeof value !== 'object') return null;
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') {
      out[k] = String(v);
    }
  }
  return Object.keys(out).length > 0 ? out : null;
}

/** Resuelve el payload API desde apiDatos o desde data plana (PAC / actas viejas). */
export function resolveActaApiDatos(record: ActaRecord): Record<string, string> {
  const fromApi = asStringRecord(record.apiDatos);
  if (fromApi) return fromApi;

  // El payload de cargue PAC ya es plano y compatible con la API.
  if (record.tipo === 'pac') {
    const fromData = asStringRecord(record.data);
    if (fromData && (fromData.actaNumero || fromData.pacNumero)) {
      return fromData;
    }
  }

  throw new Error(
    'Esta acta no tiene datos para subir. Vuélvela a guardar desde el formulario.',
  );
}

export async function uploadActaRecord(record: ActaRecord): Promise<void> {
  const pdfUri = record.attachments?.pdfUri;
  if (!pdfUri) {
    throw new Error('No hay PDF guardado para esta acta.');
  }

  const info = await FileSystem.getInfoAsync(pdfUri);
  if (!info.exists) {
    throw new Error('El PDF ya no está en el dispositivo. Genera el acta de nuevo.');
  }

  const fileName =
    record.attachments.pdfFileName ||
    `${record.titulo.replace(/[^\w.-]+/g, '_')}.pdf`;
  const datos = resolveActaApiDatos(record);

  if (record.tipo === 'pac') {
    await uploadPacActaPayload({ datos, pdfUri, fileName });
  } else {
    const reciboPublicoUri = record.attachments?.reciboPublicoUri;
    if (reciboPublicoUri) {
      const reciboInfo = await FileSystem.getInfoAsync(reciboPublicoUri);
      if (!reciboInfo.exists) {
        throw new Error(
          'La foto del recibo público ya no está en el dispositivo. Genera el acta de nuevo.',
        );
      }
    }
    await uploadHogarActaPayload({
      datos,
      pdfUri,
      fileName,
      reciboPublicoUri,
    });
  }

  await markActaSynced(record.id);
}
