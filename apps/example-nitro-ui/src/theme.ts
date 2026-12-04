import { useColorScheme } from 'nitro-ui-renderer';

export interface AppTheme {
  isDark: boolean;
  background: number;
  surface: number;
  surfaceMuted: number;
  border: number;
  textPrimary: number;
  textSecondary: number;
  accent: number;
  accentSoft: number;
  accentText: number;
  success: number;
  successSoft: number;
  danger: number;
  dangerSoft: number;
}

const LIGHT_THEME: AppTheme = {
  isDark: false,
  background: 0xf4f5f7ff,
  surface: 0xffffffff,
  surfaceMuted: 0xf1f5f9ff,
  border: 0xe2e8f0ff,
  textPrimary: 0x0f172aff,
  textSecondary: 0x64748bff,
  accent: 0x2563ebff,
  accentSoft: 0xeff6ffff,
  accentText: 0xffffffff,
  success: 0x15803dff,
  successSoft: 0xdcfce7ff,
  danger: 0xdc2626ff,
  dangerSoft: 0xfee2e2ff,
};

const DARK_THEME: AppTheme = {
  isDark: true,
  background: 0x09090bff,
  surface: 0x18181bff,
  surfaceMuted: 0x27272aff,
  border: 0x3f3f46ff,
  textPrimary: 0xfafafaff,
  textSecondary: 0xa1a1aaff,
  accent: 0x3b82f6ff,
  accentSoft: 0x172554ff,
  accentText: 0xffffffff,
  success: 0x4ade80ff,
  successSoft: 0x052e16ff,
  danger: 0xf87171ff,
  dangerSoft: 0x450a0aff,
};

export function useAppTheme(): AppTheme {
  const scheme = useColorScheme();
  return scheme === 'dark' ? DARK_THEME : LIGHT_THEME;
}
