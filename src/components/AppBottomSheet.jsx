import { useEffect, useMemo } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  FadeIn,
  FadeOut,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Text } from 'react-native-paper';

import { KeyboardAwareSheetScroll } from './KeyboardAwareSheetScroll';
import { radii, shadows, spacing } from '../constants/tokens';
import { useAppTheme } from '../theme';

export function AppBottomSheet({
  children,
  title,
  visible,
  onClose,
  keyboardAware = true,
}) {
  const insets = useSafeAreaInsets();
  const { colors, colorScheme } = useAppTheme();
  const styles = useMemo(() => createStyles(colors, colorScheme), [colors, colorScheme]);
  const progress = useSharedValue(visible ? 1 : 0);

  useEffect(() => {
    progress.value = withTiming(visible ? 1 : 0, { duration: 240 });
  }, [visible, progress]);

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: interpolate(progress.value, [0, 1], [420, 0]) }],
    opacity: progress.value,
  }));

  return (
    <Modal
      animationType="none"
      transparent
      visible={visible}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.keyboardRoot}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
      <Animated.View entering={FadeIn.duration(180)} exiting={FadeOut.duration(180)} style={styles.fill}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <Animated.View
          style={[
            styles.sheet,
            sheetStyle,
            { paddingBottom: Math.max(insets.bottom, spacing.lg) },
          ]}
        >
          <View style={styles.handle} />
          <Text variant="titleMedium" style={styles.title}>
            {title}
          </Text>
          {keyboardAware ? (
            <KeyboardAwareSheetScroll>{children}</KeyboardAwareSheetScroll>
          ) : (
            children
          )}
        </Animated.View>
      </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function createStyles(colors, colorScheme) {
  return StyleSheet.create({
    keyboardRoot: {
      flex: 1,
    },
    fill: {
      flex: 1,
      justifyContent: 'flex-end',
      backgroundColor:
        colorScheme === 'dark' ? 'rgba(0, 0, 0, 0.55)' : 'rgba(16, 19, 38, 0.32)',
    },
    backdrop: {
      flex: 1,
    },
    sheet: {
      backgroundColor: colors.surface,
      borderTopLeftRadius: radii.xl,
      borderTopRightRadius: radii.xl,
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.md,
      gap: spacing.md,
      ...shadows.card,
    },
    handle: {
      alignSelf: 'center',
      width: 56,
      height: 5,
      borderRadius: radii.pill,
      backgroundColor: colors.border,
    },
    title: {
      color: colors.text,
      fontWeight: '700',
    },
  });
}