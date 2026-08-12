import * as FileSystem from 'expo-file-system/legacy';
import * as ImageManipulator from 'expo-image-manipulator';
import type { HogaresFormData } from '../types/hogares';
import { AuthExpiredError } from '../types/auth';
import { MEDINA_API_BASE } from './auth';
import { buildActaFileName } from './hogaresPdf';
import { buildHogaresApiDatos } from './hogaresApiDatos';
import { getAccessToken, clearSession } from './storage';

const HOGAR_URL = `${MEDINA_API_BASE}/hogar`;
const MAX_RECIBO_BYTES = 5 * 1024 * 1024;

export type UploadHogarResponse = {
  success: boolean;
  message: string;
  id?: number;
  archivo?: string;
  reciboPublico?: string;
  tipo?: string;
  usuario_id?: number;
};

type UploadParams = {
  form: HogaresFormData;
  pdfUri: string;
  reciboPublicoUri?: string;
};

/** Copia el PDF a un archivo con el nombre oficial antes de subirlo. */
async function prepareNamedPdf(pdfUri: string, fileName: string): Promise<string> {
  const dir = FileSystem.cacheDirectory || FileSystem.documentDirectory;
  if (!dir) return pdfUri;

  const dest = `${dir}${fileName}`;
  if (dest === pdfUri) return pdfUri;

  try {
    const info = await FileSystem.getInfoAsync(dest);
    if (info.exists) {
      await FileSystem.deleteAsync(dest, { idempotent: true });
    }

    const base64 = await FileSystem.readAsStringAsync(pdfUri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    await FileSystem.writeAsStringAsync(dest, base64, {
      encoding: FileSystem.EncodingType.Base64,
    });
    return dest;
  } catch {
    return pdfUri;
  }
}

/**
 * Comprime el recibo a JPEG y lo devuelve en base64.
 * Evita FormData/Blob (roto en Expo Go / Hermes).
 */
async function prepareReciboBase64(uri: string): Promise<string> {
  let currentUri = uri;
  let quality = 0.7;
  let width = 1280;

  for (let attempt = 0; attempt < 4; attempt += 1) {
    const result = await ImageManipulator.manipulateAsync(
      currentUri,
      [{ resize: { width } }],
      {
        compress: quality,
        format: ImageManipulator.SaveFormat.JPEG,
      },
    );
    currentUri = result.uri;

    const info = await FileSystem.getInfoAsync(currentUri, { size: true });
    const size = info.exists && 'size' in info ? Number(info.size || 0) : 0;
    if (size > 0 && size <= MAX_RECIBO_BYTES) {
      return FileSystem.readAsStringAsync(currentUri, {
        encoding: FileSystem.EncodingType.Base64,
      });
    }

    quality = Math.max(0.35, quality - 0.15);
    width = Math.max(720, Math.round(width * 0.75));
  }

  throw new Error('La foto del recibo público supera 5 MB. Toma otra más liviana.');
}

async function parseUploadResponse(status: number, body: string): Promise<UploadHogarResponse> {
  if (status === 401) {
    await clearSession();
    throw new AuthExpiredError('Token inválido o expirado. Inicia sesión de nuevo.');
  }

  let data: UploadHogarResponse;
  try {
    data = JSON.parse(body) as UploadHogarResponse;
  } catch {
    throw new Error(
      body
        ? `Respuesta inválida del servidor (${status}).`
        : 'La respuesta del servidor no es válida.',
    );
  }

  if (status < 200 || status >= 300 || !data.success) {
    if (status === 422) {
      throw new Error(data.message || 'Datos incompletos: revisa el PDF, el recibo y el formulario.');
    }
    if (status >= 500) {
      throw new Error(data.message || 'Error del servidor al guardar el acta.');
    }
    throw new Error(data.message || `No se pudo subir el acta (${status}).`);
  }

  return data;
}

/**
 * Sube el acta con el mismo método estable del PDF (uploadAsync).
 * El recibo va como texto base64 en el campo multipart `reciboPublicoBase64`
 * (Expo Go no soporta bien 2 archivos en FormData).
 */
export async function uploadHogarActaPayload({
  datos,
  pdfUri,
  fileName,
  reciboPublicoUri,
}: {
  datos: Record<string, string>;
  pdfUri: string;
  fileName: string;
  reciboPublicoUri?: string;
}): Promise<UploadHogarResponse> {
  if (!pdfUri) {
    throw new Error('No hay PDF para enviar.');
  }
  if (!reciboPublicoUri) {
    throw new Error('Adjunta la foto del recibo público antes de subir.');
  }
  if (!datos.actaNumero) {
    throw new Error('Falta el número de acta (actaNumero) para nombrar el recibo.');
  }

  const token = await getAccessToken();
  if (!token) {
    throw new AuthExpiredError('No hay sesión activa. Inicia sesión de nuevo.');
  }

  const reciboInfo = await FileSystem.getInfoAsync(reciboPublicoUri);
  if (!reciboInfo.exists) {
    throw new Error('La foto del recibo público ya no está en el dispositivo.');
  }

  const fileUri = await prepareNamedPdf(pdfUri, fileName);
  const reciboPublicoBase64 = await prepareReciboBase64(reciboPublicoUri);

  const result = await FileSystem.uploadAsync(HOGAR_URL, fileUri, {
    httpMethod: 'POST',
    uploadType: FileSystem.FileSystemUploadType.MULTIPART,
    fieldName: 'archivo',
    mimeType: 'application/pdf',
    parameters: {
      datos: JSON.stringify(datos),
      reciboPublicoBase64,
      reciboPublicoMime: 'image/jpeg',
    },
    headers: {
      Accept: 'application/json',
      'X-Medina-Token': token,
      Authorization: `Bearer ${token}`,
    },
  });

  return parseUploadResponse(result.status, result.body);
}

export async function uploadHogarActa({
  form,
  pdfUri,
  reciboPublicoUri,
}: UploadParams): Promise<UploadHogarResponse> {
  return uploadHogarActaPayload({
    datos: buildHogaresApiDatos(form),
    pdfUri,
    fileName: buildActaFileName(form.actaNumero, form.viviendaNumero),
    reciboPublicoUri: reciboPublicoUri || form.reciboPublicoUri || undefined,
  });
}

export function isAuthExpiredError(err: unknown): err is AuthExpiredError {
  return err instanceof AuthExpiredError || (err as { name?: string })?.name === 'AuthExpiredError';
}
