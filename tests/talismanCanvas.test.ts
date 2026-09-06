import { Children, type ReactElement } from 'react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('react-native', () => ({
  Image: 'img', Text: 'text', View: 'view', StyleSheet: { create: (value: unknown) => value },
}));
vi.mock('expo-linear-gradient', () => ({ LinearGradient: 'gradient' }));
vi.mock('@/components/AuraBackdrop', () => ({ AuraBackdrop: 'aura' }));
vi.mock('@/constants/design', () => ({ fontFamilies: {}, tightTracking: (size: number) => -0.025 * size }));
vi.mock('@/utils/affirmation', () => import('../src/utils/affirmation'));

import { TalismanCanvas, type TalismanCanvasProps } from '../src/components/TalismanCanvas';

function textNodes(element: ReactElement<Record<string, any>>): ReactElement<Record<string, any>>[] {
  return [
    ...(element.type === 'text' ? [element] : []),
    ...Children.toArray(element.props.children).flatMap((child) =>
      typeof child === 'object' && 'props' in child ? textNodes(child as ReactElement<Record<string, any>>) : [],
    ),
  ];
}

describe('wallpaper text rendering', () => {
  it.each([180, 360, 1080])('keeps multiline text and spacing proportional at width %s', (width) => {
    const props = {
      width,
      theme: { colors: {} },
      card: { image: 1 },
      affirmationText: '첫 줄\r\n둘째 줄',
      displayDate: '2026.09.07',
    } as TalismanCanvasProps;
    const canvas = (TalismanCanvas as unknown as { render: (props: TalismanCanvasProps, ref: null) => ReactElement<Record<string, any>> }).render(props, null);
    const [affirmation, date] = textNodes(canvas);
    expect(affirmation.props.children).toBe('첫 줄\n둘째 줄');
    expect(affirmation.props.adjustsFontSizeToFit).toBeFalsy();
    expect(affirmation.props.allowFontScaling).toBe(false);
    expect(date.props.allowFontScaling).toBe(false);
    const style = Object.assign({}, ...affirmation.props.style);
    expect(style.fontSize).toBe(23 * width / 360);
    expect(style.lineHeight / style.fontSize).toBeCloseTo(1.45);
  });
});
