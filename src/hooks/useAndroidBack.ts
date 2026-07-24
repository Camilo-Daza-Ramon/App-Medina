import { useEffect } from 'react';
import { Alert, BackHandler } from 'react-native';

type UseAndroidBackOptions = {
  /** Si true, el botón atrás está activo. */
  enabled?: boolean;
  /** Acción principal (p. ej. ir a home o paso anterior). Debe devolver true si consumió el evento. */
  onBack: () => boolean | void;
  /** En la pantalla raíz: pedir confirmación antes de salir/minimizar. */
  confirmExit?: boolean;
};

/**
 * Captura el botón / gesto atrás de Android para navegar dentro de la app
 * en lugar de minimizarla de inmediato.
 */
export function useAndroidBack({
  enabled = true,
  onBack,
  confirmExit = false,
}: UseAndroidBackOptions) {
  useEffect(() => {
    if (!enabled) return;

    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (confirmExit) {
        Alert.alert('Salir de la app', '¿Deseas salir de Medina?', [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Salir',
            style: 'destructive',
            onPress: () => BackHandler.exitApp(),
          },
        ]);
        return true;
      }

      const result = onBack();
      return result === false ? false : true;
    });

    return () => subscription.remove();
  }, [enabled, onBack, confirmExit]);
}
