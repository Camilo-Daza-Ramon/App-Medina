import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
} from 'react-native';
import type { SiNo } from '../../types/hogares';

type FieldProps = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  keyboardType?: KeyboardTypeOptions;
  multiline?: boolean;
  editable?: boolean;
};

export function FormField({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  multiline,
  editable = true,
}: FieldProps) {
  const resolvedPlaceholder =
    placeholder ?? (editable === false ? undefined : `Ingresa ${label.toLowerCase()}`);

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, multiline && styles.inputMultiline, !editable && styles.inputDisabled]}
        value={value}
        onChangeText={onChangeText}
        placeholder={resolvedPlaceholder}
        placeholderTextColor="#8FA3B5"
        keyboardType={keyboardType}
        multiline={multiline}
        editable={editable}
        textAlignVertical={multiline ? 'top' : 'center'}
      />
    </View>
  );
}

type SiNoProps = {
  label: string;
  value: SiNo;
  onChange: (value: SiNo) => void;
  hint?: string;
};

export function SiNoField({ label, value, onChange, hint }: SiNoProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      <View style={styles.row}>
        {(['SI', 'NO'] as const).map((option) => {
          const active = value === option;
          return (
            <Pressable
              key={option}
              style={[styles.choice, active && styles.choiceActive]}
              onPress={() => onChange(option)}
            >
              <Text style={[styles.choiceText, active && styles.choiceTextActive]}>{option}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

type ChoiceGroupProps = {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  multi?: boolean;
  values?: string[];
  onChangeMulti?: (values: string[]) => void;
};

export function ChoiceGroup({
  label,
  options,
  value,
  onChange,
  multi,
  values = [],
  onChangeMulti,
}: ChoiceGroupProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.wrap}>
        {options.map((option) => {
          const active = multi ? values.includes(option) : value === option;
          return (
            <Pressable
              key={option}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => {
                if (multi && onChangeMulti) {
                  onChangeMulti(
                    active ? values.filter((v) => v !== option) : [...values, option],
                  );
                } else {
                  onChange(option);
                }
              }}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{option}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

type SectionProps = {
  title: string;
  children: ReactNode;
};

export function FormSection({ title, children }: SectionProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

type GpsProps = {
  latitud: string;
  longitud: string;
  loading: boolean;
  onCapture: () => void;
};

export function GpsFields({ latitud, longitud, loading, onCapture }: GpsProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>Coordenadas del dispositivo</Text>
      <View style={styles.coordsRow}>
        <View style={styles.coordBox}>
          <Text style={styles.coordLabel}>Latitud</Text>
          <Text style={styles.coordValue}>{latitud || '—'}</Text>
        </View>
        <View style={styles.coordBox}>
          <Text style={styles.coordLabel}>Longitud</Text>
          <Text style={styles.coordValue}>{longitud || '—'}</Text>
        </View>
      </View>
      <Pressable style={styles.gpsButton} onPress={onCapture} disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.gpsButtonText}>Obtener ubicación actual</Text>
        )}
      </Pressable>
    </View>
  );
}

type PhotoProps = {
  label: string;
  uri: string;
  onPick: () => void;
  onClear: () => void;
  placeholderText?: string;
  coordsText?: string;
};

export function PhotoField({
  label,
  uri,
  onPick,
  onClear,
  placeholderText = 'Adjuntar fotografía',
  coordsText,
}: PhotoProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {uri ? (
        <View>
          <Image source={{ uri }} style={styles.photo} />
          {coordsText ? <Text style={styles.coordsHint}>{coordsText}</Text> : null}
          <View style={styles.row}>
            <Pressable style={styles.secondaryBtn} onPress={onPick}>
              <Text style={styles.secondaryBtnText}>Cambiar</Text>
            </Pressable>
            <Pressable style={styles.secondaryBtn} onPress={onClear}>
              <Text style={styles.secondaryBtnText}>Quitar</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <Pressable style={styles.photoPlaceholder} onPress={onPick}>
          <Text style={styles.photoPlaceholderText}>{placeholderText}</Text>
        </Pressable>
      )}
    </View>
  );
}

type InfoBannerProps = {
  title: string;
  children: string;
};

export function InfoBanner({ title, children }: InfoBannerProps) {
  return (
    <View style={styles.infoBanner}>
      <View style={styles.infoBannerHeader}>
        <Text style={styles.infoBannerTitle}>{title}</Text>
      </View>
      <View style={styles.infoBannerBody}>
        <Text style={styles.infoBannerText}>{children}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#07324F',
    marginBottom: 6,
  },
  hint: {
    fontSize: 12,
    color: '#8A6A10',
    marginBottom: 8,
    lineHeight: 17,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(7, 50, 79, 0.12)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#07324F',
  },
  inputMultiline: {
    minHeight: 90,
  },
  inputDisabled: {
    backgroundColor: '#E8EEF2',
    color: '#5A7184',
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  choice: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(7, 50, 79, 0.14)',
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    alignItems: 'center',
  },
  choiceActive: {
    backgroundColor: '#07324F',
    borderColor: '#07324F',
  },
  choiceText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#07324F',
  },
  choiceTextActive: {
    color: '#FFFFFF',
  },
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(7, 50, 79, 0.14)',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipActive: {
    backgroundColor: '#2E9B72',
    borderColor: '#2E9B72',
  },
  chipText: {
    fontSize: 13,
    color: '#07324F',
    fontWeight: '600',
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(7, 50, 79, 0.08)',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#07324F',
    marginBottom: 12,
  },
  coordsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  coordBox: {
    flex: 1,
    backgroundColor: '#F4F7FA',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(7, 50, 79, 0.08)',
  },
  coordLabel: {
    fontSize: 11,
    color: '#7A8FA1',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  coordValue: {
    fontSize: 13,
    color: '#07324F',
    fontWeight: '600',
  },
  gpsButton: {
    backgroundColor: '#2E9B72',
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    minHeight: 46,
    justifyContent: 'center',
  },
  gpsButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  photo: {
    width: '100%',
    height: 160,
    borderRadius: 12,
    marginBottom: 10,
  },
  photoPlaceholder: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(7, 50, 79, 0.25)',
    borderRadius: 12,
    paddingVertical: 28,
    alignItems: 'center',
    backgroundColor: '#F4F7FA',
  },
  photoPlaceholderText: {
    color: '#5A7184',
    fontSize: 13,
    fontWeight: '600',
  },
  secondaryBtn: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(7, 50, 79, 0.16)',
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: '#F4F7FA',
  },
  secondaryBtnText: {
    color: '#07324F',
    fontWeight: '600',
    fontSize: 13,
  },
  coordsHint: {
    marginBottom: 8,
    fontSize: 12,
    color: '#5A7184',
  },
  infoBanner: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(7, 50, 79, 0.18)',
    overflow: 'hidden',
    marginBottom: 14,
    backgroundColor: '#FFFFFF',
  },
  infoBannerHeader: {
    backgroundColor: '#D7DEE5',
    paddingVertical: 10,
    paddingHorizontal: 14,
    alignItems: 'center',
  },
  infoBannerTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1B3345',
  },
  infoBannerBody: {
    padding: 14,
  },
  infoBannerText: {
    fontSize: 14,
    lineHeight: 21,
    color: '#1B3345',
  },
});
