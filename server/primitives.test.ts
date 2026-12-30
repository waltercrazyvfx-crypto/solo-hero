import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { TextInput, View } from '../client/src/game/primitives';

describe('web primitives keep DOM props clean', () => {
  it('maps a tooling dataLoc prop to a valid data-loc attribute instead of leaking it to the input', () => {
    const html = renderToStaticMarkup(
      createElement(TextInput, { dataLoc: 'client/src/pages/Onboarding.tsx:240', value: '30', placeholder: '年齡' } as never),
    );
    expect(html).toContain('data-loc="client/src/pages/Onboarding.tsx:240"');
    expect(html).not.toContain('dataLoc');
    expect(html).not.toContain('dataloc');
    expect(html).toContain('value="30"');
    expect(html).toContain('placeholder="年齡"');
  });

  it('drops unknown component props and keeps supported input attributes', () => {
    const html = renderToStaticMarkup(
      createElement(TextInput, {
        value: '12',
        maxLength: 3,
        keyboardType: 'number-pad',
        placeholderTextColor: '#687B92',
        selectionColor: '#ff0000',
        someUnknownProp: 'x',
      } as never),
    );
    expect(html).not.toContain('someUnknownProp');
    expect(html).not.toContain('placeholderTextColor');
    expect(html).not.toContain('keyboardType');
    expect(html).toMatch(/inputmode="numeric"/i);
    expect(html).toContain('maxLength="3"');
    expect(html).toContain('--ph:#687B92');
  });

  it('does not forward dataLoc from View wrappers onto the div', () => {
    const html = renderToStaticMarkup(createElement(View, { dataLoc: 'x:1' } as never, 'hi'));
    expect(html).toContain('hi');
    expect(html).not.toContain('dataLoc');
  });
});

describe('jsx runtime shim', () => {
  it('renames injected dataLoc to data-loc on host elements', async () => {
    const shim = await import('../client/src/game/jsx-runtime');
    const { renderToStaticMarkup } = await import('react-dom/server');
    const html = renderToStaticMarkup(shim.jsxDEV('div', { dataLoc: 'x:1', className: 'a' }, undefined, false) as never);
    expect(html).toContain('data-loc="x:1"');
    expect(html).not.toContain('dataLoc');
    expect(html).not.toContain('dataloc');
  });
  it('keeps dataLoc on components untouched for component-level handling', async () => {
    const shim = await import('../client/src/game/jsx-runtime');
    const el = shim.jsxDEV(View, { dataLoc: 'x:2' } as never, undefined, false) as never;
    expect((el as { props: Record<string, unknown> }).props.dataLoc).toBe('x:2');
  });
});
