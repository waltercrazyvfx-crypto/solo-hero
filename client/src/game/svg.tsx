import React from 'react';

type P = Record<string, any>;

const camel = (k: string) => k.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const fix = (p: P) => {
  const out: P = {};
  for (const [k, v] of Object.entries(p)) {
    if (v === undefined) continue;
    out[camel(k)] = v;
  }
  return out;
};

export const Svg = ({ children, width = '100%', height = '100%', viewBox, style, ...rest }: P & { children?: React.ReactNode }) =>
  <svg width={width} height={height} viewBox={viewBox} style={style} {...fix(rest)}>{children}</svg>;
export const Circle = (p: P) => <circle {...fix(p)} />;
export const Line = (p: P) => <line {...fix(p)} />;
export const Path = (p: P) => <path {...fix(p)} />;
export const G = (p: P) => <g {...fix(p)} />;
export const Rect = (p: P) => <rect {...fix(p)} />;
export const Defs = (p: P) => <defs>{p.children}</defs>;
export const Stop = (p: P) => <stop {...fix(p)} />;
export const SvgGradient = ({ id, x1 = '0', y1 = '0', x2 = '1', y2 = '0', children, ...rest }: P & { children?: React.ReactNode }) => (
  <linearGradient id={id} x1={x1} y1={y1} x2={x2} y2={y2} {...fix(rest)}>{children}</linearGradient>
);
