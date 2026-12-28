import { TextInput } from 'react-native-paper';

import { useAppTheme } from '../theme';

export function AuthTextField({ style, ...props }) {
  const { colors, paperTheme } = useAppTheme();

  return (
    <TextInput
      mode="outlined"
      textColor={colors.text}
      placeholderTextColor={colors.textMuted}
      outlineColor={colors.border}
      activeOutlineColor={colors.primary}
      cursorColor={colors.primary}
      selectionColor={colors.primary}
      theme={{
        colors: {
          ...paperTheme.colors,
          onSurface: colors.text,
          onSurfaceVariant: colors.textMuted,
        },
      }}
      style={[{ backgroundColor: colors.surface }, style]}
      {...props}
    />
  );
}