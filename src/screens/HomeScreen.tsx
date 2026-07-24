import { useEffect, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { AppIcon } from '../components/AppIcon';
import { getActaCounts } from '../services/actasStorage';
import type { ActaCounts } from '../types/actas';
import type { User } from '../types/auth';

type HomeScreenProps = {
  user: User;
  onOpenProfile: () => void;
  onOpenHogares: () => void;
  onOpenPac: () => void;
  onOpenPending: () => void;
  onOpenSynced: () => void;
};

const EMPTY_COUNTS: ActaCounts = { pending: 0, synced: 0 };

export function HomeScreen({
  user,
  onOpenProfile,
  onOpenHogares,
  onOpenPac,
  onOpenPending,
  onOpenSynced,
}: HomeScreenProps) {
  const firstName = user.name.split(' ')[0] || user.name;
  const [counts, setCounts] = useState<ActaCounts>(EMPTY_COUNTS);

  useEffect(() => {
    let active = true;
    (async () => {
      const next = await getActaCounts();
      if (active) setCounts(next);
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.logoCircle}>
            <Image
              source={require('../../assets/logo-medina.png')}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
          <View style={styles.greetingBlock}>
            <Text style={styles.hello}>Hola, {firstName}</Text>
            <Text style={styles.subtitle}>
              Selecciona el tipo de acta que vas a diligenciar
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Actas</Text>
          <Text style={styles.sectionHint}>Elige una opción para continuar</Text>

          <Pressable
            style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
            onPress={onOpenHogares}
          >
            <View style={[styles.cardIcon, styles.cardIconHogares]}>
              <AppIcon name="home-outline" size={26} color="#07324F" />
            </View>
            <View style={styles.cardText}>
              <Text style={styles.cardTitle}>Hogares</Text>
              <Text style={styles.cardDescription}>
                Diligenciar actas relacionadas con hogares
              </Text>
            </View>
            <AppIcon name="chevron-forward" size={20} color="#7A8FA1" />
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
            onPress={onOpenPac}
          >
            <View style={[styles.cardIcon, styles.cardIconPac]}>
              <AppIcon name="document-text-outline" size={26} color="#07324F" />
            </View>
            <View style={styles.cardText}>
              <Text style={styles.cardTitle}>PAC</Text>
              <Text style={styles.cardDescription}>
                Diligenciar actas del proceso PAC
              </Text>
            </View>
            <AppIcon name="chevron-forward" size={20} color="#7A8FA1" />
          </Pressable>
        </View>

        <View style={[styles.section, styles.sectionSpacing]}>
          <Text style={styles.sectionTitle}>Diligenciadas</Text>
          <Text style={styles.sectionHint}>
            Actas guardadas en el dispositivo. Puedes trabajar sin internet y
            subirlas después.
          </Text>

          <Pressable
            style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
            onPress={onOpenPending}
          >
            <View style={[styles.cardIcon, styles.cardIconPending]}>
              <AppIcon name="pending-upload" size={26} color="#07324F" />
            </View>
            <View style={styles.cardText}>
              <Text style={styles.cardTitle}>Pendientes de subir</Text>
              <Text style={styles.cardDescription}>
                Guardadas en el celular, aún no llegan al servidor
              </Text>
            </View>
            <View style={styles.countBadge}>
              <Text style={styles.countText}>{counts.pending}</Text>
            </View>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
            onPress={onOpenSynced}
          >
            <View style={[styles.cardIcon, styles.cardIconSynced]}>
              <AppIcon name="cloud-synced" size={26} color="#07324F" />
            </View>
            <View style={styles.cardText}>
              <Text style={styles.cardTitle}>Ya en el servidor</Text>
              <Text style={styles.cardDescription}>
                Subidas correctamente y sincronizadas
              </Text>
            </View>
            <View style={[styles.countBadge, styles.countBadgeSynced]}>
              <Text style={[styles.countText, styles.countTextSynced]}>
                {counts.synced}
              </Text>
            </View>
          </Pressable>
        </View>
      </ScrollView>

      <Pressable
        style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
        onPress={onOpenProfile}
        accessibilityLabel="Configuración y perfil"
      >
        <AppIcon name="settings-outline" size={24} color="#FFFFFF" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EEF3F6',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 110,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 32,
  },
  logoCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#07324F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 3,
  },
  logo: {
    width: 46,
    height: 46,
  },
  greetingBlock: {
    flex: 1,
  },
  hello: {
    fontSize: 24,
    fontWeight: '700',
    color: '#07324F',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#5A7184',
    lineHeight: 20,
  },
  section: {
    gap: 12,
  },
  sectionSpacing: {
    marginTop: 28,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#07324F',
  },
  sectionHint: {
    fontSize: 14,
    color: '#7A8FA1',
    marginBottom: 4,
    lineHeight: 20,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: 'rgba(7, 50, 79, 0.08)',
    shadowColor: '#07324F',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 2,
    gap: 12,
  },
  cardPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  cardIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardIconHogares: {
    backgroundColor: 'rgba(46, 155, 114, 0.16)',
  },
  cardIconPac: {
    backgroundColor: 'rgba(20, 90, 140, 0.14)',
  },
  cardIconPending: {
    backgroundColor: 'rgba(212, 160, 23, 0.18)',
  },
  cardIconSynced: {
    backgroundColor: 'rgba(46, 155, 114, 0.16)',
  },
  cardText: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#07324F',
    marginBottom: 4,
  },
  cardDescription: {
    fontSize: 13,
    color: '#5A7184',
    lineHeight: 18,
  },
  countBadge: {
    minWidth: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(212, 160, 23, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  countBadgeSynced: {
    backgroundColor: 'rgba(46, 155, 114, 0.16)',
  },
  countText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#8A6A10',
  },
  countTextSynced: {
    color: '#1F7A58',
  },
  fab: {
    position: 'absolute',
    right: 22,
    bottom: 24,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#07324F',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#07324F',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
    borderWidth: 2,
    borderColor: 'rgba(46, 155, 114, 0.55)',
  },
  fabPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.96 }],
  },
});
