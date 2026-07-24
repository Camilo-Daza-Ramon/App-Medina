import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { AppIcon } from '../components/AppIcon';
import {
  changePassword,
  isAuthExpiredError,
  updateProfile,
} from '../services/profileApi';
import {
  syncOfflineAuthPassword,
  syncOfflineAuthUser,
} from '../services/offlineAuth';
import type { User } from '../types/auth';

type ProfileScreenProps = {
  user: User;
  onBack: () => void;
  onLogout: () => void;
  onUserUpdated: (user: User) => void;
  onAuthExpired: () => void;
};

export function ProfileScreen({
  user,
  onBack,
  onLogout,
  onUserUpdated,
  onAuthExpired,
}: ProfileScreenProps) {
  const [email, setEmail] = useState(user.email);
  const [cedula, setCedula] = useState(user.cedula);
  const [celular, setCelular] = useState(user.celular);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const handleAuthError = (err: unknown) => {
    if (isAuthExpiredError(err)) {
      Alert.alert('Sesión expirada', err.message || 'Inicia sesión de nuevo.');
      onAuthExpired();
      return true;
    }
    return false;
  };

  const handleUpdateProfile = async () => {
    const nextEmail = email.trim();
    const nextCedula = cedula.trim();
    const nextCelular = celular.trim();

    if (!nextEmail || !nextCedula || !nextCelular) {
      Alert.alert('Campos incompletos', 'Completa correo, cédula y celular.');
      return;
    }

    if (!nextEmail.includes('@')) {
      Alert.alert('Correo inválido', 'Ingresa un correo electrónico válido.');
      return;
    }

    try {
      setSavingProfile(true);
      const updated = await updateProfile(user, {
        email: nextEmail,
        cedula: nextCedula,
        celular: nextCelular,
      });
      await syncOfflineAuthUser(updated);
      onUserUpdated(updated);
      setEmail(updated.email);
      setCedula(updated.cedula);
      setCelular(updated.celular);
      Alert.alert('Listo', 'Información personal actualizada.');
    } catch (err) {
      if (handleAuthError(err)) return;
      Alert.alert(
        'Error',
        err instanceof Error ? err.message : 'No se pudo actualizar el perfil.',
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert('Campos incompletos', 'Completa todos los campos de contraseña.');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'La nueva contraseña y su confirmación no coinciden.');
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert('Contraseña corta', 'La nueva contraseña debe tener al menos 6 caracteres.');
      return;
    }

    try {
      setSavingPassword(true);
      const message = await changePassword({
        current_password: currentPassword,
        new_password: newPassword,
        confirm_password: confirmPassword,
      });
      await syncOfflineAuthPassword(newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      Alert.alert('Listo', message);
    } catch (err) {
      if (handleAuthError(err)) return;
      Alert.alert(
        'Error',
        err instanceof Error ? err.message : 'No se pudo cambiar la contraseña.',
      );
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Pressable style={styles.backButton} onPress={onBack}>
          <AppIcon name="chevron-back" size={22} color="#07324F" />
        </Pressable>
        <Text style={styles.topTitle}>Mi perfil</Text>
        <View style={styles.backPlaceholder} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.hero}>
          <View style={styles.logoCircle}>
            <Image
              source={require('../../assets/logo-medina.png')}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.name}>{user.name}</Text>
          <Text style={styles.role}>{user.rol}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Información personal</Text>

          <Text style={styles.label}>Correo</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="correo@ejemplo.com"
            placeholderTextColor="#8FA3B5"
            editable={!savingProfile}
          />

          <Text style={styles.label}>Cédula</Text>
          <TextInput
            style={styles.input}
            value={cedula}
            onChangeText={setCedula}
            keyboardType="number-pad"
            placeholder="Número de cédula"
            placeholderTextColor="#8FA3B5"
            editable={!savingProfile}
          />

          <Text style={styles.label}>Celular</Text>
          <TextInput
            style={styles.input}
            value={celular}
            onChangeText={setCelular}
            keyboardType="phone-pad"
            placeholder="Número de celular"
            placeholderTextColor="#8FA3B5"
            editable={!savingProfile}
          />

          <InfoRow label="Estado" value={user.status} />
          <InfoRow label="Firma" value={user.firma} />

          <Pressable
            style={[styles.secondaryButton, savingProfile && styles.btnDisabled]}
            onPress={() => void handleUpdateProfile()}
            disabled={savingProfile || savingPassword}
          >
            {savingProfile ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.secondaryButtonText}>Actualizar datos</Text>
            )}
          </Pressable>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Cambiar contraseña</Text>

          <Text style={styles.label}>Contraseña actual</Text>
          <TextInput
            style={styles.input}
            value={currentPassword}
            onChangeText={setCurrentPassword}
            secureTextEntry
            placeholder="••••••••"
            placeholderTextColor="#8FA3B5"
            editable={!savingPassword}
          />

          <Text style={styles.label}>Nueva contraseña</Text>
          <TextInput
            style={styles.input}
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry
            placeholder="••••••••"
            placeholderTextColor="#8FA3B5"
            editable={!savingPassword}
          />

          <Text style={styles.label}>Confirmar nueva contraseña</Text>
          <TextInput
            style={styles.input}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            placeholder="••••••••"
            placeholderTextColor="#8FA3B5"
            editable={!savingPassword}
          />

          <Pressable
            style={[styles.primaryButton, savingPassword && styles.btnDisabled]}
            onPress={() => void handleChangePassword()}
            disabled={savingPassword || savingProfile}
          >
            {savingPassword ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryButtonText}>Guardar contraseña</Text>
            )}
          </Pressable>
        </View>

        <Pressable
          style={styles.logoutButton}
          onPress={onLogout}
          disabled={savingProfile || savingPassword}
        >
          <AppIcon name="log-out-outline" size={18} color="#C0392B" />
          <Text style={styles.logoutText}>Cerrar sesión</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value || '—'}</Text>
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
  topTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#07324F',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  hero: {
    alignItems: 'center',
    marginBottom: 22,
    marginTop: 8,
  },
  logoCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    shadowColor: '#07324F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 3,
  },
  logo: {
    width: 60,
    height: 60,
  },
  name: {
    fontSize: 20,
    fontWeight: '700',
    color: '#07324F',
    textAlign: 'center',
  },
  role: {
    marginTop: 4,
    fontSize: 14,
    color: '#2E9B72',
    fontWeight: '600',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(7, 50, 79, 0.08)',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#07324F',
    marginBottom: 12,
  },
  row: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#D5DEE6',
    paddingBottom: 10,
    marginBottom: 10,
  },
  rowLabel: {
    fontSize: 12,
    color: '#7A8FA1',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  rowValue: {
    fontSize: 15,
    color: '#1B3345',
  },
  label: {
    fontSize: 13,
    color: '#5A7184',
    marginBottom: 6,
    marginTop: 4,
  },
  input: {
    backgroundColor: '#F4F7FA',
    borderWidth: 1,
    borderColor: 'rgba(7, 50, 79, 0.12)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#07324F',
    marginBottom: 10,
  },
  primaryButton: {
    marginTop: 8,
    backgroundColor: '#2E9B72',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    minHeight: 48,
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  secondaryButton: {
    marginTop: 8,
    backgroundColor: '#07324F',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    minHeight: 48,
    justifyContent: 'center',
  },
  secondaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  btnDisabled: {
    opacity: 0.7,
  },
  logoutButton: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: 'rgba(192, 57, 43, 0.08)',
  },
  logoutText: {
    color: '#C0392B',
    fontSize: 15,
    fontWeight: '600',
  },
});
