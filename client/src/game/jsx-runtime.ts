/**
 * JSX runtime shim.
 *
 * The Manus preview editor injects a camelCase `dataLoc` prop onto elements
 * for element picking. On host elements (div, button, svg…) React logs
 * "React does not recognize the `dataLoc` prop on a DOM element". This shim
 * wraps the real runtimes and renames the prop to the valid `data-loc`
 * attribute, so element picking keeps working without the warning.
 *
 * Aliased in vite.config.ts for `react/jsx-runtime` and
 * `react/jsx-dev-runtime`.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import * as dev from 'react/jsx-dev-runtime';
import * as prod from 'react/jsx-runtime';

type Props = Record<string, any> | null | undefined;

export function stripDataLoc(type: unknown, props: Props): Props {
  if (typeof type !== 'string' || !props || !Object.prototype.hasOwnProperty.call(props, 'dataLoc')) return props;
  const { dataLoc, ...rest } = props;
  return { ...rest, 'data-loc': dataLoc };
}

export const Fragment = dev.Fragment;

export function jsxDEV(type: any, props: Props, key?: any, isStatic?: boolean, source?: any, self?: any) {
  return (dev as any).jsxDEV(type, stripDataLoc(type, props), key, isStatic, source, self);
}

export function jsx(type: any, props: Props, key?: any) {
  return (prod as any).jsx(type, stripDataLoc(type, props), key);
}

export function jsxs(type: any, props: Props, key?: any) {
  return (prod as any).jsxs(type, stripDataLoc(type, props), key);
}
