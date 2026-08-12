import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import * as Location from 'expo-location';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { AppIcon } from '../components/AppIcon';
import { OfflineBanner } from '../components/OfflineBanner';
import { SignatureModal } from '../components/SignatureModal';
import { useAndroidBack } from '../hooks/useAndroidBack';
import { useNetworkStatus } from '../hooks/useNetworkStatus';
import { upsertActa } from '../services/actasStorage';
import {
  buildActaDisplayTitle,
  buildHogaresCarguePayload,
} from '../services/hogaresCargue';
import { buildHogaresApiDatos } from '../services/hogaresApiDatos';
import {
  buildActaFileName,
  generateHogaresActaPdf,
  getShareablePdfUri,
  saveActaToUserFolder,
} from '../services/hogaresPdf';
import { isAuthExpiredError, uploadHogarActa } from '../services/hogaresUpload';
import type { User } from '../types/auth';
import {
  createEmptyHogaresForm,
  emptyPhoto,
  FOTO_INTERIOR_FIELDS,
  HOGARES_STEPS_FULL,
  HOGARES_STEPS_SIN_ENERGIA,
  type FirmanteBlock,
  type HogaresFormData,
  type HogaresStepKey,
} from '../types/hogares';
import {
  DocumentoStep,
  FichaStep,
  FirmasStep,
  FotosStep,
  GeneralidadesStep,
  InfoImportanteStep,
  LevantamientoStep,
  ObservacionesSitioStep,
  RiesgosStep,
  SocializacionStep,
  SocioeconomicaStep,
  UbicacionStep,
  ViviendaStep,
} from './hogares/HogaresFormSteps';

type HogaresFormScreenProps = {
  user: User;
  onBack: () => void;
  onSaved: () => void;
  /** Sesión expirada / 401 → limpiar y mostrar login */
  onAuthExpired: () => void;
};

type FirmanteRole = 'tecnico' | 'propietario' | 'testigo1' | 'testigo2';

function createId() {
  return `hogares_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

async function getCoords(): Promise<{ latitud: string; longitud: string }> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Sin permiso de ubicación');
  }
  const position = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.High,
  });
  return {
    latitud: position.coords.latitude.toFixed(6),
    longitud: position.coords.longitude.toFixed(6),
  };
}

async function compressPickedImage(uri: string): Promise<string> {
  try {
    const result = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: 1280 } }],
      {
        compress: 0.55,
        format: ImageManipulator.SaveFormat.JPEG,
      },
    );
    return result.uri || uri;
  } catch {
    return uri;
  }
}

async function pickImageUri(fromCamera: boolean): Promise<string | null> {
  if (fromCamera) {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permiso requerido', 'Activa el acceso a la cámara.');
      return null;
    }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.55 });
    if (result.canceled || !result.assets[0]?.uri) return null;
    return compressPickedImage(result.assets[0].uri);
  }

  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    Alert.alert('Permiso requerido', 'Activa el acceso a tus fotos.');
    return null;
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.55,
  });
  if (result.canceled || !result.assets[0]?.uri) return null;
  return compressPickedImage(result.assets[0].uri);
}

function askImageSource(onSelected: (fromCamera: boolean) => void) {
  Alert.alert('Adjuntar imagen', '¿Cómo deseas cargarla?', [
    { text: 'Cámara', onPress: () => onSelected(true) },
    { text: 'Galería', onPress: () => onSelected(false) },
    { text: 'Cancelar', style: 'cancel' },
  ]);
}

function updateFirmante(
  form: HogaresFormData,
  role: FirmanteRole,
  partial: Partial<FirmanteBlock>,
): HogaresFormData {
  return {
    ...form,
    [role]: {
      ...form[role],
      ...partial,
    },
  };
}

export function HogaresFormScreen({ user, onBack, onSaved, onAuthExpired }: HogaresFormScreenProps) {
  const [form, setForm] = useState<HogaresFormData>(() => ({
    ...createEmptyHogaresForm(),
    profesionalEncargado: user.name || '',
    tecnico: {
      ...createEmptyHogaresForm().tecnico,
      nombre: user.name || '',
      cedula: user.cedula || '',
    },
  }));
  const [stepIndex, setStepIndex] = useState(0);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [recordId] = useState(createId);
  const [signingRole, setSigningRole] = useState<FirmanteRole | null>(null);
  const scrollRef = useRef<ScrollView>(null);
  const { isOnline } = useNetworkStatus();

  const steps = useMemo(() => {
    if (form.energia === 'NO') return [...HOGARES_STEPS_SIN_ENERGIA];
    return [...HOGARES_STEPS_FULL];
  }, [form.energia]);

  const safeStepIndex = Math.min(stepIndex, steps.length - 1);
  const currentStep = steps[safeStepIndex];
  const isLast = safeStepIndex >= steps.length - 1;

  useEffect(() => {
    if (stepIndex > steps.length - 1) {
      setStepIndex(steps.length - 1);
    }
  }, [stepIndex, steps.length]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [safeStepIndex]);

  const patch = (key: keyof HogaresFormData, value: HogaresFormData[keyof HogaresFormData]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const captureGps = async () => {
    try {
      setGpsLoading(true);
      const coords = await getCoords();
      setForm((prev) => ({ ...prev, ...coords }));
    } catch {
      Alert.alert('Error', 'No se pudo obtener la ubicación del dispositivo.');
    } finally {
      setGpsLoading(false);
    }
  };

  const pickSimpleImage = (key: 'rutaFotoUri' | 'reciboPublicoUri') => {
    askImageSource(async (fromCamera) => {
      const uri = await pickImageUri(fromCamera);
      if (uri) patch(key, uri);
    });
  };

  const pickEvidence = (
    key:
      | (typeof FOTO_INTERIOR_FIELDS)[number]['key']
      | 'docIdentidadFrontal'
      | 'docIdentidadPosterior',
    withCoords: boolean,
  ) => {
    askImageSource(async (fromCamera) => {
      const uri = await pickImageUri(fromCamera);
      if (!uri) return;

      let latitud = '';
      let longitud = '';
      if (withCoords) {
        try {
          const coords = await getCoords();
          latitud = coords.latitud;
          longitud = coords.longitud;
        } catch {
          Alert.alert(
            'Sin coordenadas',
            'Se guardó la foto, pero no se pudieron capturar coordenadas.',
          );
        }
      }

      patch(key, {
        uri,
        latitud,
        longitud,
        capturedAt: new Date().toISOString(),
      });
    });
  };

  const clearEvidence = (key: (typeof FOTO_INTERIOR_FIELDS)[number]['key']) => {
    patch(key, emptyPhoto());
  };

  const changeFirmante = (
    role: FirmanteRole,
    field: 'nombre' | 'cedula',
    value: string,
  ) => {
    setForm((prev) => updateFirmante(prev, role, { [field]: value }));
  };

  const uploadFirma = (role: FirmanteRole) => {
    askImageSource(async (fromCamera) => {
      const uri = await pickImageUri(fromCamera);
      if (uri) setForm((prev) => updateFirmante(prev, role, { firmaUri: uri }));
    });
  };

  const validateStep = (key: HogaresStepKey): string | null => {
    if (key === 'ficha') {
      if (!form.profesionalEncargado.trim()) return 'Ingresa el profesional encargado.';
      if (!form.actaNumero.trim()) return 'Ingresa el número de acta.';
      if (!form.veredaComunidad.trim()) return 'Ingresa la vereda y/o comunidad.';
      if (!form.viviendaNumero.trim()) return 'Ingresa el número de vivienda.';
      if (!form.latitud || !form.longitud) return 'Captura la ubicación GPS.';
    }

    if (key === 'generalidades') {
      if (!form.beneficiarioNombre.trim()) return 'Ingresa el nombre del beneficiario.';
      if (!form.beneficiarioDocumento.trim()) return 'Ingresa el documento de identidad.';
      if (!form.energia) return 'Selecciona SI/NO en Energía (SDL).';
    }

    if (key === 'socioeconomica') {
      if (!form.viviendaPropia) return 'Indica si la vivienda es propia.';
      if (!form.estadoCivil) return 'Selecciona el estado civil.';
      if (!form.hayNinos) return 'Indica si hay niños en el hogar.';
      if (!form.gradoEscolaridad) return 'Selecciona el grado de escolaridad.';
      if (!form.trabaja) return 'Indica si trabaja.';
      if (!form.reciboPublicoUri) return 'Adjunta la foto del recibo público.';
    }

    if (key === 'firmas') {
      if (!form.tecnico.nombre.trim() || !form.tecnico.cedula.trim()) {
        return 'Completa nombre y cédula del técnico.';
      }
      if (!form.tecnico.firmaUri) return 'Agrega la firma del técnico.';
      if (!form.propietario.nombre.trim() || !form.propietario.cedula.trim()) {
        return 'Completa nombre y cédula del propietario.';
      }
      if (!form.propietario.firmaUri) return 'Agrega la firma del propietario.';
      if (!form.propietario.fotoConCedulaUri) {
        return 'Sube la foto del propietario con la cédula en la mano.';
      }
    }

    return null;
  };

  const goNext = () => {
    const error = validateStep(currentStep.key);
    if (error) {
      Alert.alert('Completa esta fase', error);
      return;
    }
    if (isLast) return;
    setStepIndex((prev) => Math.min(prev + 1, steps.length - 1));
    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    });
  };

  const goBackStep = () => {
    if (safeStepIndex === 0) {
      Alert.alert('Salir del formulario', '¿Deseas salir sin guardar el acta?', [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Salir', style: 'destructive', onPress: onBack },
      ]);
      return;
    }
    setStepIndex((prev) => Math.max(prev - 1, 0));
    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    });
  };

  useAndroidBack({
    onBack: () => {
      goBackStep();
      return true;
    },
  });

  const persistActaParaCargue = async (syncStatus: 'pending' | 'synced' = 'pending') => {
    if (!form.pdfUri) {
      throw new Error('Falta el PDF del acta.');
    }

    const now = new Date().toISOString();
    const payload = buildHogaresCarguePayload(form);
    const titulo = buildActaDisplayTitle(form.actaNumero, form.viviendaNumero);
    const pdfFileName = buildActaFileName(form.actaNumero, form.viviendaNumero);

    await upsertActa({
      id: recordId,
      tipo: 'hogares',
      titulo: `Hogares · ${titulo}`,
      createdAt: now,
      updatedAt: now,
      syncStatus,
      data: payload as unknown as Record<string, unknown>,
      apiDatos: buildHogaresApiDatos(form),
      attachments: {
        pdfUri: form.pdfUri,
        pdfFileName,
        reciboPublicoUri: form.reciboPublicoUri || undefined,
      },
    });
  };

  const openActaShare = async (pdfUri: string, fileName: string) => {
    if (!(await Sharing.isAvailableAsync())) {
      Alert.alert('No disponible', 'Este dispositivo no permite compartir archivos.');
      return;
    }
    try {
      const shareUri = await getShareablePdfUri(pdfUri);
      await Sharing.shareAsync(shareUri, {
        mimeType: 'application/pdf',
        dialogTitle: fileName,
        UTI: 'com.adobe.pdf',
      });
    } catch (err) {
      console.error(err);
      Alert.alert(
        'No se pudo compartir',
        'Prueba "Guardar en carpeta" o "Ver / Imprimir" y desde ahí guarda el PDF.',
      );
    }
  };

  const handleGenerarActa = async () => {
    const error = validateStep('firmas');
    if (error) {
      Alert.alert('Completa firmas', error);
      return;
    }

    try {
      setBusy(true);
      const pdfUri = await generateHogaresActaPdf(form);
      setForm((prev) => ({ ...prev, actaGenerada: true, pdfUri }));

      const fileName = buildActaFileName(form.actaNumero, form.viviendaNumero);
      setBusy(false);

      Alert.alert(
        'Acta generada',
        `Archivo: ${fileName}\n\nElige dónde guardarlo o cómo abrirlo. Luego usa "Guardar acta para cargue" para dejarla en Pendientes.`,
        [
          {
            text: 'Guardar en Documentos',
            onPress: async () => {
              try {
                const saved = await saveActaToUserFolder(
                  pdfUri,
                  form.actaNumero,
                  form.viviendaNumero,
                );
                if (saved.ok) {
                  Alert.alert(
                    'Guardada',
                    `Se guardó como ${saved.fileName} en la carpeta que elegiste.`,
                  );
                  return;
                }
                if (saved.canceled) {
                  Alert.alert('Cancelado', 'No se eligió carpeta. Puedes usar Compartir.');
                  return;
                }
                Alert.alert('Error al guardar', saved.error || 'Intenta con Compartir.');
              } catch (err) {
                console.error(err);
                Alert.alert('Error', 'No se pudo guardar el PDF. Prueba Compartir.');
              }
            },
          },
          {
            text: 'Ver / Imprimir',
            onPress: async () => {
              try {
                await Print.printAsync({ uri: pdfUri });
              } catch (err) {
                console.error(err);
                await openActaShare(pdfUri, fileName);
              }
            },
          },
          {
            text: 'Compartir',
            onPress: () => {
              void openActaShare(pdfUri, fileName);
            },
          },
        ],
      );
    } catch (err) {
      console.error(err);
      Alert.alert(
        'Error',
        err instanceof Error ? err.message : 'No se pudo generar el PDF del acta.',
      );
      setBusy(false);
    }
  };

  const handleSubirActa = async () => {
    if (!isOnline) {
      Alert.alert(
        'Sin conexión',
        'No hay WiFi ni datos. Guarda el acta para cargue y súbela cuando recuperes conexión.',
      );
      return;
    }
    if (!form.actaGenerada || !form.pdfUri) {
      Alert.alert('Primero genera el acta', 'Debes generar el acta antes de subirla.');
      return;
    }

    try {
      setBusy(true);
      const result = await uploadHogarActa({
        form,
        pdfUri: form.pdfUri,
        reciboPublicoUri: form.reciboPublicoUri || undefined,
      });

      await persistActaParaCargue('synced');

      Alert.alert(
        'Acta subida',
        `El acta se subió correctamente.\nID: ${result.id ?? '—'}\nArchivo: ${result.archivo || buildActaFileName(form.actaNumero, form.viviendaNumero)}`,
        [{ text: 'OK', onPress: onSaved }],
      );
    } catch (err) {
      console.error(err);
      if (isAuthExpiredError(err)) {
        Alert.alert('Sesión expirada', err.message, [
          {
            text: 'Iniciar sesión',
            onPress: onAuthExpired,
          },
        ]);
        return;
      }
      Alert.alert(
        'Error al subir',
        err instanceof Error ? err.message : 'No se pudo subir el acta al servidor.',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleGuardarParaCargue = async () => {
    if (!form.actaGenerada || !form.pdfUri) {
      Alert.alert('Primero genera el acta', 'Debes generar el acta antes de guardarla para cargue.');
      return;
    }

    try {
      setBusy(true);
      await persistActaParaCargue('pending');
      Alert.alert(
        'Guardada para cargue',
        `Se guardó el JSON de respuestas y el PDF (${buildActaFileName(form.actaNumero, form.viviendaNumero)}).\nQuedó en Pendientes de subir.`,
        [{ text: 'OK', onPress: onSaved }],
      );
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'No se pudo guardar el acta para cargue.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Pressable style={styles.backButton} onPress={goBackStep}>
          <AppIcon name="chevron-back" size={22} color="#07324F" />
        </Pressable>
        <View style={styles.topTitles}>
          <Text style={styles.topEyebrow}>Acta Hogares</Text>
          <Text style={styles.topTitle}>{currentStep.title}</Text>
        </View>
        <View style={styles.backPlaceholder} />
      </View>

      <View style={styles.progressWrap}>
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${((safeStepIndex + 1) / steps.length) * 100}%` },
            ]}
          />
        </View>
        <Text style={styles.progressText}>
          Fase {safeStepIndex + 1} de {steps.length}
        </Text>
      </View>

      {form.energia === 'NO' &&
      (currentStep.key === 'observacionesSitio' || currentStep.key === 'firmas') ? (
        <View style={styles.banner}>
          <Text style={styles.bannerText}>
            Energía (SDL) = NO. Se omitió el diagnóstico; completa observaciones en sitio y firmas.
          </Text>
        </View>
      ) : null}

      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      >
        {currentStep.key === 'ficha' ? (
          <FichaStep form={form} patch={patch} gpsLoading={gpsLoading} onGps={captureGps} />
        ) : null}
        {currentStep.key === 'generalidades' ? (
          <GeneralidadesStep
            form={form}
            patch={patch}
            onEnergiaChange={(v) => patch('energia', v)}
          />
        ) : null}
        {currentStep.key === 'socioeconomica' ? (
          <SocioeconomicaStep
            form={form}
            patch={patch}
            onPickRecibo={() => pickSimpleImage('reciboPublicoUri')}
            onClearRecibo={() => patch('reciboPublicoUri', '')}
          />
        ) : null}
        {currentStep.key === 'ubicacion' ? (
          <UbicacionStep
            form={form}
            patch={patch}
            onPickPhoto={() => pickSimpleImage('rutaFotoUri')}
          />
        ) : null}
        {currentStep.key === 'vivienda' ? <ViviendaStep form={form} patch={patch} /> : null}
        {currentStep.key === 'levantamiento' ? (
          <LevantamientoStep form={form} patch={patch} />
        ) : null}
        {currentStep.key === 'riesgos' ? <RiesgosStep form={form} patch={patch} /> : null}
        {currentStep.key === 'socializacion' ? <SocializacionStep /> : null}
        {currentStep.key === 'fotos' ? (
          <FotosStep
            form={form}
            onPickEvidence={pickEvidence}
            onClearEvidence={clearEvidence}
          />
        ) : null}
        {currentStep.key === 'documento' ? (
          <DocumentoStep
            form={form}
            patch={patch}
            onPickEvidence={(key) => pickEvidence(key, false)}
          />
        ) : null}
        {currentStep.key === 'infoImportante' ? (
          <InfoImportanteStep form={form} patch={patch} />
        ) : null}
        {currentStep.key === 'observacionesSitio' ? (
          <ObservacionesSitioStep
            form={form}
            patch={patch}
            sinEnergia={form.energia === 'NO'}
          />
        ) : null}
        {currentStep.key === 'firmas' ? (
          <FirmasStep
            form={form}
            onChangeFirmante={changeFirmante}
            onRequestDrawSignature={setSigningRole}
            onUploadSignature={uploadFirma}
            onClearSignature={(role) =>
              setForm((prev) => updateFirmante(prev, role, { firmaUri: '' }))
            }
            onUploadFotoPropietario={() => {
              askImageSource(async (fromCamera) => {
                const uri = await pickImageUri(fromCamera);
                if (uri) {
                  setForm((prev) =>
                    updateFirmante(prev, 'propietario', { fotoConCedulaUri: uri }),
                  );
                }
              });
            }}
            onClearFotoPropietario={() =>
              setForm((prev) =>
                updateFirmante(prev, 'propietario', { fotoConCedulaUri: '' }),
              )
            }
          />
        ) : null}

        {isLast ? (
          <View style={styles.finalActionsInline}>
            <OfflineBanner
              visible={!isOnline}
              message="Sin conexión: puedes generar y guardar para cargue. Subir al servidor está bloqueado."
            />
            <Pressable
              style={[styles.actionPrimary, busy && styles.buttonDisabled]}
              onPress={handleGenerarActa}
              disabled={busy}
            >
              <Text style={styles.actionPrimaryText}>
                {busy ? 'Procesando...' : 'Generar acta'}
              </Text>
            </Pressable>
            <Pressable
              style={[
                styles.actionSecondary,
                (!form.actaGenerada || busy || !isOnline) && styles.buttonDisabled,
              ]}
              onPress={handleSubirActa}
              disabled={!form.actaGenerada || busy || !isOnline}
            >
              <Text style={styles.actionSecondaryText}>
                {isOnline ? 'Subir acta' : 'Subir acta (sin conexión)'}
              </Text>
            </Pressable>
            <Pressable
              style={[
                styles.actionOffline,
                (!form.actaGenerada || busy) && styles.buttonDisabled,
              ]}
              onPress={handleGuardarParaCargue}
              disabled={!form.actaGenerada || busy}
            >
              <Text style={styles.actionOfflineText}>Guardar acta para cargue</Text>
            </Pressable>
          </View>
        ) : null}
      </ScrollView>

      {!isLast ? (
        <View style={styles.footer}>
          <Pressable style={styles.secondaryButton} onPress={goBackStep}>
            <Text style={styles.secondaryButtonText}>
              {safeStepIndex === 0 ? 'Salir' : 'Atrás'}
            </Text>
          </Pressable>
          <Pressable style={styles.primaryButton} onPress={goNext}>
            <Text style={styles.primaryButtonText}>Siguiente</Text>
          </Pressable>
        </View>
      ) : null}

      <SignatureModal
        visible={Boolean(signingRole)}
        title="Firmar"
        onCancel={() => setSigningRole(null)}
        onSave={(firmaUri) => {
          if (!signingRole) return;
          setForm((prev) => updateFirmante(prev, signingRole, { firmaUri }));
          setSigningRole(null);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EEF3F6',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 8,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backPlaceholder: {
    width: 40,
  },
  topTitles: {
    alignItems: 'center',
  },
  topEyebrow: {
    fontSize: 11,
    color: '#7A8FA1',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  topTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#07324F',
  },
  progressWrap: {
    paddingHorizontal: 24,
    marginBottom: 8,
  },
  progressTrack: {
    height: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(7, 50, 79, 0.1)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#2E9B72',
  },
  progressText: {
    marginTop: 6,
    fontSize: 12,
    color: '#7A8FA1',
    fontWeight: '600',
  },
  banner: {
    marginHorizontal: 24,
    marginBottom: 8,
    backgroundColor: 'rgba(212, 160, 23, 0.16)',
    borderRadius: 12,
    padding: 12,
  },
  bannerText: {
    color: '#8A6A10',
    fontSize: 13,
    lineHeight: 18,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 28,
  },
  footer: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#D5DEE6',
    backgroundColor: '#EEF3F6',
  },
  secondaryButton: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(7, 50, 79, 0.18)',
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  secondaryButtonText: {
    color: '#07324F',
    fontWeight: '700',
  },
  primaryButton: {
    flex: 1.4,
    borderRadius: 12,
    backgroundColor: '#2E9B72',
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  finalActionsInline: {
    gap: 8,
    marginTop: 16,
    paddingTop: 12,
    paddingBottom: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#D5DEE6',
  },
  actionPrimary: {
    backgroundColor: '#2E9B72',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  actionPrimaryText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
  actionSecondary: {
    backgroundColor: '#07324F',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  actionSecondaryText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
  actionOffline: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(212, 160, 23, 0.55)',
    paddingVertical: 14,
    alignItems: 'center',
  },
  actionOfflineText: {
    color: '#8A6A10',
    fontWeight: '700',
    fontSize: 15,
  },
  buttonDisabled: {
    opacity: 0.45,
  },
});
