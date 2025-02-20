import { useColorScheme as _useColorScheme } from 'react-native';

/**
 * A custom hook that returns the current color scheme of the device.
 * Defaults to 'light' if no color scheme is found.
 */
export function useColorScheme() {
  return _useColorScheme() ?? 'light';
}
