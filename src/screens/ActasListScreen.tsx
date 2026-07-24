import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import * as Print from 'expo-print';
import { AppIcon } from '../components/AppIcon';
import { OfflineBanner } from '../components/OfflineBanner';
import { useNetworkStatus } from '../hooks/useNetworkStatus';
import { deleteActa, getActasByStatus } from '../services/actasStorage';
import {
  isAuthExpiredError as isHogarAuthExpired,
} from '../services/hogaresUpload';
import {
  isAuthExpiredError as isPacAuthExpired,
} from '../services/pacUpload';
import { uploadActaRecord } from '../services/uploadActaRecord';
import type { ActaRecord, ActaSyncStatus } from '../types/actas';

const SYNCED_LIMIT = 10;

type ActasListScreenProps = {
  mode: ActaSyncStatus;
  onBack: () => void;
  onAuthExpired: () => void;
};

function toFileUri(uri: string) {
  if (!uri) return uri;
  if (uri.startsWith('file://') || uri.startsWith('content://')) return uri;
  return `file://${uri}`;
}

function formatDate(iso: string) {
  try {
    const d = new Date(iso);
    return d.toLocaleString('es-CO', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

function tipoLabel(tipo: ActaRecord['tipo']) {
  return tipo === 'pac' ? 'PAC' : 'Hogares';
}

export function ActasListScreen({ mode, onBack, onAuthExpired }: ActasListScreenProps) {
  const [items, setItems] = useState<ActaRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const { isOnline } = useNetworkStatus();

  const isPending = mode === 'pending';
  const title = isPending ? 'Pendientes de subir' : 'Ya en el servidor';
  const subtitle = isPending
    ? isOnline
      ? 'Selecciona actas para subir, ver el PDF o eliminarlas.'
      : 'Sin conexión: puedes ver o eliminar. La subida se habilita con WiFi o datos.'
    : 'Últimas 10 actas subidas. Puedes abrir el PDF para revisarlo.';

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const list = await getActasByStatus(mode);
      setItems(mode === 'synced' ? list.slice(0, SYNCED_LIMIT) : list);
      setSelected({});
    } finally {
      setLoading(false);
    }
  }, [mode]);

  useEffect(() => {
    void load();
  }, [load]);

  const selectedIds = useMemo(
    () => Object.keys(selected).filter((id) => selected[id]),
    [selected],
  );

  const allSelected = items.length > 0 && selectedIds.length === items.length;

  const toggleOne = (id: string) => {
    setSelected((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleAll = () => {
    if (allSelected) {
      setSelected({});
      return;
    }
    const next: Record<string, boolean> = {};
    for (const item of items) next[item.id] = true;
    setSelected(next);
  };

  const viewPdf = async (record: ActaRecord) => {
    const pdfUri = record.attachments?.pdfUri;
    if (!pdfUri) {
      Alert.alert('Sin PDF', 'Esta acta no tiene PDF guardado en el dispositivo.');
      return;
    }
    try {
      const fileUri = toFileUri(pdfUri);
      const info = await FileSystem.getInfoAsync(fileUri);
      if (!info.exists) {
        Alert.alert('PDF no encontrado', 'El archivo ya no está en el celular.');
        return;
      }
      // Visor del sistema (sin content://; Sharing ya no lo acepta).
      await Print.printAsync({ uri: fileUri });
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'No se pudo abrir el PDF.');
    }
  };

  const confirmDelete = (record: ActaRecord) => {
    Alert.alert(
      'Eliminar acta',
      `¿Eliminar "${record.titulo}" del celular?\nLos datos y el PDF local se borrarán.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              const pdfUri = record.attachments?.pdfUri;
              await deleteActa(record.id);
              if (pdfUri) {
                await FileSystem.deleteAsync(pdfUri, { idempotent: true }).catch(() => undefined);
              }
              await load();
            } catch {
              Alert.alert('Error', 'No se pudo eliminar el acta.');
            }
          },
        },
      ],
    );
  };

  const uploadRecords = async (records: ActaRecord[]) => {
    if (!isOnline) {
      Alert.alert(
        'Sin conexión',
        'No hay WiFi ni datos. Conéctate de nuevo para subir las actas al servidor.',
      );
      return;
    }
    if (records.length === 0) {
      Alert.alert('Sin selección', 'Selecciona al menos un acta para subir.');
      return;
    }

    setBusy(true);
    let ok = 0;
    const errors: string[] = [];

    try {
      for (let i = 0; i < records.length; i += 1) {
        const record = records[i];
        setProgress(`Subiendo ${i + 1} de ${records.length}…`);
        try {
          await uploadActaRecord(record);
          ok += 1;
        } catch (err) {
          if (isHogarAuthExpired(err) || isPacAuthExpired(err)) {
            Alert.alert('Sesión expirada', 'Inicia sesión de nuevo para continuar.');
            onAuthExpired();
            return;
          }
          const msg = err instanceof Error ? err.message : 'Error desconocido';
          errors.push(`${record.titulo}: ${msg}`);
        }
      }

      await load();

      if (errors.length === 0) {
        Alert.alert(
          'Listo',
          ok === 1
            ? 'El acta se subió correctamente.'
            : `Se subieron ${ok} actas correctamente.`,
        );
      } else {
        Alert.alert(
          'Resultado',
          `Subidas: ${ok}\nFallidas: ${errors.length}\n\n${errors.slice(0, 4).join('\n')}${
            errors.length > 4 ? '\n…' : ''
          }`,
        );
      }
    } finally {
      setBusy(false);
      setProgress('');
    }
  };

  const handleUploadSelected = () => {
    const records = items.filter((a) => selected[a.id]);
    void uploadRecords(records);
  };

  const handleUploadAll = () => {
    Alert.alert(
      'Subir todas',
      `¿Subir las ${items.length} actas pendientes?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Subir todas', onPress: () => void uploadRecords(items) },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Pressable
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
          onPress={onBack}
          disabled={busy}
        >
          <AppIcon name="chevron-back" size={22} color="#07324F" />
          <Text style={styles.backText}>Inicio</Text>
        </Pressable>
      </View>

      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
        {isPending ? (
          <OfflineBanner
            visible={!isOnline}
            message="Sin conexión: Subir seleccionadas / Subir todas están bloqueados."
          />
        ) : null}
      </View>

      {isPending && items.length > 0 ? (
        <View style={styles.toolbar}>
          <Pressable
            style={({ pressed }) => [styles.toolBtn, pressed && styles.pressed]}
            onPress={toggleAll}
            disabled={busy}
          >
            <Text style={styles.toolBtnText}>
              {allSelected ? 'Quitar selección' : 'Seleccionar todas'}
            </Text>
          </Pressable>
          <Text style={styles.selCount}>
            {selectedIds.length}/{items.length}
          </Text>
        </View>
      ) : null}

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color="#07324F" size="large" />
        </View>
      ) : items.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyTitle}>
            {isPending ? 'No hay actas pendientes' : 'Aún no hay actas sincronizadas'}
          </Text>
          <Text style={styles.emptyHint}>
            {isPending
              ? 'Cuando guardes un acta para cargue, aparecerá aquí.'
              : 'Las actas que subas correctamente se listarán aquí.'}
          </Text>
        </View>
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {items.map((item) => {
            const isOn = Boolean(selected[item.id]);
            return (
              <View key={item.id} style={styles.card}>
                {isPending ? (
                  <Pressable
                    style={styles.checkHit}
                    onPress={() => toggleOne(item.id)}
                    disabled={busy}
                  >
                    <View style={[styles.checkbox, isOn && styles.checkboxOn]}>
                      {isOn ? <Text style={styles.checkMark}>✓</Text> : null}
                    </View>
                  </Pressable>
                ) : null}

                <View style={styles.cardBody}>
                  <View style={styles.badgeRow}>
                    <View
                      style={[
                        styles.tipoBadge,
                        item.tipo === 'pac' ? styles.tipoPac : styles.tipoHogar,
                      ]}
                    >
                      <Text style={styles.tipoBadgeText}>{tipoLabel(item.tipo)}</Text>
                    </View>
                    <Text style={styles.dateText}>{formatDate(item.updatedAt)}</Text>
                  </View>
                  <Text style={styles.cardTitle} numberOfLines={2}>
                    {item.titulo}
                  </Text>
                  {item.attachments?.pdfFileName ? (
                    <Text style={styles.fileName} numberOfLines={1}>
                      {item.attachments.pdfFileName}
                    </Text>
                  ) : null}

                  <View style={styles.actions}>
                    <Pressable
                      style={({ pressed }) => [styles.actionBtn, pressed && styles.pressed]}
                      onPress={() => void viewPdf(item)}
                      disabled={busy}
                    >
                      <Text style={styles.actionBtnText}>Ver PDF</Text>
                    </Pressable>
                    {isPending ? (
                      <Pressable
                        style={({ pressed }) => [
                          styles.actionBtn,
                          styles.actionDanger,
                          pressed && styles.pressed,
                        ]}
                        onPress={() => confirmDelete(item)}
                        disabled={busy}
                      >
                        <Text style={[styles.actionBtnText, styles.actionDangerText]}>
                          Eliminar
                        </Text>
                      </Pressable>
                    ) : null}
                  </View>
                </View>
              </View>
            );
          })}
        </ScrollView>
      )}

      {isPending && items.length > 0 ? (
        <View style={styles.footer}>
          {busy ? (
            <View style={styles.busyRow}>
              <ActivityIndicator color="#FFFFFF" />
              <Text style={styles.busyText}>{progress || 'Subiendo…'}</Text>
            </View>
          ) : (
            <>
              <Pressable
                style={({ pressed }) => [
                  styles.primaryBtn,
                  (selectedIds.length === 0 || !isOnline) && styles.btnDisabled,
                  pressed && selectedIds.length > 0 && isOnline && styles.pressed,
                ]}
                onPress={handleUploadSelected}
                disabled={selectedIds.length === 0 || !isOnline}
              >
                <Text style={styles.primaryBtnText}>
                  {isOnline
                    ? `Subir seleccionadas (${selectedIds.length})`
                    : 'Subir seleccionadas (sin conexión)'}
                </Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [
                  styles.secondaryBtn,
                  !isOnline && styles.btnDisabled,
                  pressed && isOnline && styles.pressed,
                ]}
                onPress={handleUploadAll}
                disabled={!isOnline}
              >
                <Text style={styles.secondaryBtnText}>
                  {isOnline
                    ? `Subir todas (${items.length})`
                    : 'Subir todas (sin conexión)'}
                </Text>
              </Pressable>
            </>
          )}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EEF3F6',
  },
  topBar: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 4,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingRight: 12,
  },
  backText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#07324F',
  },
  header: {
    paddingHorizontal: 24,
    paddingBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#07324F',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: '#5A7184',
    lineHeight: 20,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    marginBottom: 8,
  },
  toolBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: 'rgba(7, 50, 79, 0.08)',
  },
  toolBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#07324F',
  },
  selCount: {
    fontSize: 13,
    color: '#7A8FA1',
    fontWeight: '600',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 24,
    gap: 12,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#07324F',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptyHint: {
    fontSize: 14,
    color: '#7A8FA1',
    textAlign: 'center',
    lineHeight: 20,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(7, 50, 79, 0.08)',
    gap: 10,
  },
  checkHit: {
    paddingTop: 4,
    paddingRight: 2,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: 'rgba(7, 50, 79, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  checkboxOn: {
    backgroundColor: '#07324F',
    borderColor: '#07324F',
  },
  checkMark: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 16,
  },
  cardBody: {
    flex: 1,
    gap: 6,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  tipoBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  tipoHogar: {
    backgroundColor: 'rgba(46, 155, 114, 0.16)',
  },
  tipoPac: {
    backgroundColor: 'rgba(20, 90, 140, 0.14)',
  },
  tipoBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#07324F',
  },
  dateText: {
    fontSize: 11,
    color: '#7A8FA1',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#07324F',
    lineHeight: 22,
  },
  fileName: {
    fontSize: 12,
    color: '#5A7184',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  actionBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: 'rgba(7, 50, 79, 0.08)',
  },
  actionDanger: {
    backgroundColor: 'rgba(180, 50, 50, 0.1)',
  },
  actionBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#07324F',
  },
  actionDangerText: {
    color: '#B32D2D',
  },
  footer: {
    paddingHorizontal: 24,
    paddingTop: 10,
    paddingBottom: 16,
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(7, 50, 79, 0.08)',
    backgroundColor: '#EEF3F6',
  },
  primaryBtn: {
    backgroundColor: '#07324F',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryBtn: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(7, 50, 79, 0.18)',
  },
  secondaryBtnText: {
    color: '#07324F',
    fontSize: 15,
    fontWeight: '700',
  },
  btnDisabled: {
    opacity: 0.45,
  },
  busyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: '#07324F',
    borderRadius: 14,
    paddingVertical: 16,
  },
  busyText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.88,
  },
});
