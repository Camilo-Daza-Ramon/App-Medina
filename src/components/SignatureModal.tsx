import { useMemo, useRef, useState } from 'react';
import {
  Modal,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { strokesToPngDataUri } from '../utils/signaturePng';
import { dataUriToFile } from '../services/pdfImages';

type SignatureModalProps = {
  visible: boolean;
  title: string;
  onCancel: () => void;
  onSave: (dataUrl: string) => void;
};

type Point = { x: number; y: number };

function pointsToPath(points: Point[]) {
  if (points.length === 0) return '';
  const [first, ...rest] = points;
  return `M ${first.x} ${first.y} ${rest.map((p) => `L ${p.x} ${p.y}`).join(' ')}`;
}

export function SignatureModal({ visible, title, onCancel, onSave }: SignatureModalProps) {
  const [strokes, setStrokes] = useState<Point[][]>([]);
  const [current, setCurrent] = useState<Point[]>([]);
  const [size, setSize] = useState({ width: 300, height: 400 });
  const drawing = useRef(false);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (evt) => {
          drawing.current = true;
          const { locationX, locationY } = evt.nativeEvent;
          setCurrent([{ x: locationX, y: locationY }]);
        },
        onPanResponderMove: (evt) => {
          if (!drawing.current) return;
          const { locationX, locationY } = evt.nativeEvent;
          setCurrent((prev) => [...prev, { x: locationX, y: locationY }]);
        },
        onPanResponderRelease: () => {
          drawing.current = false;
          setCurrent((prev) => {
            if (prev.length > 0) {
              setStrokes((all) => [...all, prev]);
            }
            return [];
          });
        },
      }),
    [],
  );

  const clear = () => {
    setStrokes([]);
    setCurrent([]);
  };

  const handleLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setSize({ width, height });
  };

  const handleSave = () => {
    const all = current.length > 0 ? [...strokes, current] : strokes;
    if (all.length === 0) return;

    void (async () => {
      try {
        const png = strokesToPngDataUri(all, size.width, size.height);
        const fileUri = await dataUriToFile(png, `firma_${Date.now()}.png`);
        onSave(fileUri);
        clear();
      } catch (err) {
        console.error(err);
      }
    })();
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onCancel}>
      <View style={styles.container}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.hint}>Firma con el dedo en el área blanca</Text>

        <View style={styles.canvasWrap} onLayout={handleLayout} {...panResponder.panHandlers}>
          <Svg width="100%" height="100%">
            {strokes.map((stroke, index) => (
              <Path
                key={`s-${index}`}
                d={pointsToPath(stroke)}
                stroke="#07324F"
                strokeWidth={3}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
            {current.length > 0 ? (
              <Path
                d={pointsToPath(current)}
                stroke="#07324F"
                strokeWidth={3}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : null}
          </Svg>
        </View>

        <View style={styles.actions}>
          <Pressable
            style={styles.secondary}
            onPress={() => {
              clear();
              onCancel();
            }}
          >
            <Text style={styles.secondaryText}>Cancelar</Text>
          </Pressable>
          <Pressable style={styles.secondary} onPress={clear}>
            <Text style={styles.secondaryText}>Limpiar</Text>
          </Pressable>
          <Pressable style={styles.primary} onPress={handleSave}>
            <Text style={styles.primaryText}>Guardar</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EEF3F6',
    paddingTop: 48,
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#07324F',
    textAlign: 'center',
  },
  hint: {
    marginTop: 6,
    marginBottom: 12,
    textAlign: 'center',
    color: '#5A7184',
    fontSize: 13,
  },
  canvasWrap: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(7, 50, 79, 0.12)',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },
  secondary: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(7, 50, 79, 0.18)',
    backgroundColor: '#FFFFFF',
    paddingVertical: 14,
    alignItems: 'center',
  },
  secondaryText: {
    color: '#07324F',
    fontWeight: '700',
  },
  primary: {
    flex: 1.2,
    borderRadius: 12,
    backgroundColor: '#2E9B72',
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
