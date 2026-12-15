import { useMemo } from "react";
import { PALETTE } from "./sprites";

// Renders a sprite grid as crisp SVG rects, merging horizontal runs of one color.
export function Sprite({ map, size = 64, palette = PALETTE, className = "", title }) {
  const width = map[0].length;
  const height = map.length;

  const rects = useMemo(() => {
    const out = [];
    map.forEach((line, y) => {
      let x = 0;
      while (x < line.length) {
        const key = line[x];
        let run = 1;
        while (x + run < line.length && line[x + run] === key) run++;
        if (palette[key]) out.push({ x, y, w: run, fill: palette[key] });
        x += run;
      }
    });
    return out;
  }, [map, palette]);

  return (
    <svg
      className={`sprite ${className}`}
      viewBox={`0 0 ${width} ${height}`}
      width={size}
      height={(size * height) / width}
      shapeRendering="crispEdges"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {rects.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.w} height={1} fill={r.fill} />
      ))}
    </svg>
  );
}
