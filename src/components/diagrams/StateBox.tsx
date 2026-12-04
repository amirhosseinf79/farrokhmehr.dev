import type { CSSProperties, ReactNode } from "react";

export type BoxState = "busy" | "fail" | "ok";

const layers: Record<BoxState, string> = {
  busy: "fill-accent/12 stroke-accent",
  fail: "fill-danger/15 stroke-danger",
  ok: "fill-ok/15 stroke-ok",
};

/**
 * A diagram box with one layer per state, stacked. Animations only change the
 * opacity of a layer (`[data-state=busy]` etc.), never colours, so the box looks
 * right in both themes at every frame.
 */
export function StateBox({
  id,
  x,
  y,
  w,
  h,
  states = ["busy"],
  base = "fill-bg stroke-line-strong",
  children,
  style,
}: {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  states?: BoxState[];
  base?: string;
  children?: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <g data-box={id} style={style}>
      <rect x={x} y={y} width={w} height={h} rx="12" className={base} strokeWidth="1" />
      {states.map((s) => (
        <rect key={s} data-state={s} x={x} y={y} width={w} height={h} rx="12" className={layers[s]} strokeWidth="1.25" opacity="0" />
      ))}
      {children}
    </g>
  );
}

/** Selector for one state layer of one box. */
export const layer = (box: string, state: BoxState) => `[data-box="${box}"] [data-state="${state}"]`;
