import { useMemo } from 'react';
import { useColorScheme } from 'react-native';
import {
  DarkTheme as NavigationDarkTheme,
  DefaultTheme as NavigationDefaultTheme,
} from '@react-navigation/native';
import { useAtomValue } from 'jotai';
import {
  adaptNavigationTheme,
  MD3DarkTheme,
  MD3LightTheme,
} from 'react-native-paper';

import { darkPalette, palette, radii } from '../constants/tokens';
import { themeModeAtom } from '../store/atoms';

const { LightTheme: adaptedLightTheme, DarkTheme: adaptedDarkTheme } =
  adaptNavigationTheme({
    reactNavigationLight: NavigationDefaultTheme,
    reactNavigationDark: NavigationDarkTheme,
  });

export function useAppTheme() {
  const systemScheme = useColorScheme();
  const themeMode = useAtomValue(themeModeAtom);
  const colorScheme =
    themeMode === 'system'
      ? systemScheme === 'dark'
        ? 'dark'
        : 'light'
      : themeMode;

  return useMemo(() => {
    const resolvedMode = themeMode;
    const colors = colorScheme === 'dark' ? darkPalette : palette;
    const baseTheme = colorScheme === 'dark' ? MD3DarkTheme : MD3LightTheme;
    const navigationTheme =
      colorScheme === 'dark' ? adaptedDarkTheme : adaptedLightTheme;

    const paperTheme = {
      ...baseTheme,
      roundness: radii.md,
      colors: {
        ...baseTheme.colors,
        ...navigationTheme.colors,
        primary: colors.primary,
        secondary: colors.accent,
        background: colors.background,
        surface: colors.surface,
        surfaceVariant: colors.surfaceMuted,
        onSurface: colors.text,
        onSurfaceVariant: colors.textMuted,
        onBackground: colors.text,
        outline: colors.border,
        error: colors.danger,
        elevation: {
          ...baseTheme.colors.elevation,
          level1: colors.surface,
          level2: colors.surface,
          level3: colors.surfaceMuted,
        },
      },
    };

    const quickActionAccents =
      colorScheme === 'dark'
        ? {
            scan: colors.surfaceMuted,
            redeem: 'rgba(248, 184, 78, 0.16)',
            refer: 'rgba(88, 214, 152, 0.16)',
            history: 'rgba(122, 132, 246, 0.2)',
          }
        : {
            scan: colors.surfaceMuted,
            redeem: '#FFF1E8',
            refer: '#EFFBF4',
            history: '#F5F2FF',
          };

    const appTheme = {
      colorScheme,
      themeMode: resolvedMode,
      colors,
      quickActionAccents,
      paperTheme,
      navigationTheme: {
        ...navigationTheme,
        colors: {
          ...navigationTheme.colors,
          primary: colors.primary,
          background: colors.background,
          card: colors.surface,
          text: colors.text,
          border: colors.border,
          notification: colors.primary,
        },
      },
    };

    return appTheme;
  }, [colorScheme, themeMode, systemScheme]);
}
