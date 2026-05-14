import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { AnimatedScalePressable } from './AnimatedScalePressable';
import { palette, spacing } from '../constants/tokens';

export function SectionTitle({ title, actionLabel, onPressAction }) {
  return (
    <View style={styles.row}>
      <Text variant="titleMedium" style={styles.title}>
        {title}
      </Text>
      {actionLabel ? (
        <AnimatedScalePressable onPress={onPressAction}>
          <Text variant="labelLarge" style={styles.action}>
            {actionLabel}
          </Text>
        </AnimatedScalePressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  title: {
    color: palette.text,
    fontWeight: '700',
  },
  action: {
    color: palette.primary,
    fontWeight: '600',
  },
});
