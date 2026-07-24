import * as FileSystem from 'expo-file-system/legacy';
import * as ImageManipulator from 'expo-image-manipulator';
import { Asset } from 'expo-asset';

function guessMime(uri: string) {
  const lower = uri.toLowerCase();
  if (lower.includes('.png') || lower.startsWith('data:image/png')) return 'image/png';
  if (lower.includes('.webp')) return 'image/webp';
  if (lower.includes('svg')) return 'image/svg+xml';
  return 'image/jpeg';
}

/** Guarda un data URI (png/jpeg) como archivo local y devuelve file:// */
export async function dataUriToFile(dataUri: string, fileName: string): Promise<string> {
  const match = dataUri.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) return dataUri;

  const dir = FileSystem.cacheDirectory || FileSystem.documentDirectory;
  if (!dir) return dataUri;

  const dest = `${dir}${fileName}`;
  await FileSystem.writeAsStringAsync(dest, match[2], {
    encoding: FileSystem.EncodingType.Base64,
  });
  return dest;
}

/**
 * Convierte una imagen a data URI JPEG comprimido para el PDF.
 * Evita HTML gigantes que rompen Print / Sharing / AsyncStorage.
 */
export async function uriToCompressedDataUri(
  uri?: string | null,
  maxWidth = 640,
  quality = 0.55,
): Promise<string> {
  if (!uri) return '';
  if (uri.startsWith('data:image/svg')) return '';

  try {
    let source = uri;

    if (uri.startsWith('data:image/')) {
      const ext = uri.startsWith('data:image/png') ? 'png' : 'jpg';
      source = await dataUriToFile(uri, `tmp_img_${Date.now()}.${ext}`);
    }

    const manipulated = await ImageManipulator.manipulateAsync(
      source,
      [{ resize: { width: maxWidth } }],
      {
        compress: quality,
        format: ImageManipulator.SaveFormat.JPEG,
        base64: true,
      },
    );

    if (!manipulated.base64) return '';
    return `data:image/jpeg;base64,${manipulated.base64}`;
  } catch {
    // Fallback: lectura directa (puede fallar con archivos muy grandes)
    try {
      if (uri.startsWith('data:')) return uri;
      const base64 = await FileSystem.readAsStringAsync(uri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      return `data:${guessMime(uri)};base64,${base64}`;
    } catch {
      return '';
    }
  }
}

/** Alias usado por firmas ya en archivo o data URI pequeño. */
export async function uriToDataUri(uri?: string | null): Promise<string> {
  if (!uri) return '';
  if (uri.startsWith('data:image/svg')) return '';
  if (uri.startsWith('data:image/')) return uri;

  try {
    const base64 = await FileSystem.readAsStringAsync(uri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    return `data:${guessMime(uri)};base64,${base64}`;
  } catch {
    return '';
  }
}

export async function assetToDataUri(moduleId: number): Promise<string> {
  try {
    const asset = Asset.fromModule(moduleId);
    await asset.downloadAsync();
    const localUri = asset.localUri || asset.uri;
    if (!localUri) return '';
    return uriToCompressedDataUri(localUri, 900, 0.7);
  } catch {
    return '';
  }
}
