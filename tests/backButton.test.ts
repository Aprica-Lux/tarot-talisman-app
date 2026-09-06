import { describe, expect, it, vi } from 'vitest';

const router = vi.hoisted(() => ({ canGoBack: vi.fn(), back: vi.fn(), replace: vi.fn() }));
vi.mock('expo-router', () => ({ router }));
vi.mock('@expo/vector-icons', () => ({ Ionicons: 'icon' }));
vi.mock('react-native', () => ({
  Pressable: 'button', View: 'div', StyleSheet: { create: (value: unknown) => value },
}));
vi.mock('@/constants/design', () => ({ palette: {} }));

import { BackButton } from '../src/components/BackButton';

describe('back navigation', () => {
  it.each([true, false])('handles available history: %s', (hasHistory) => {
    vi.clearAllMocks();
    router.canGoBack.mockReturnValue(hasHistory);
    BackButton({}).props.onPress();
    expect(router.back).toHaveBeenCalledTimes(hasHistory ? 1 : 0);
    expect(router.replace).toHaveBeenCalledTimes(hasHistory ? 0 : 1);
    if (!hasHistory) expect(router.replace).toHaveBeenCalledWith('/');
  });
});
