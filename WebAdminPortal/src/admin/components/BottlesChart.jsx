import { useEffect, useRef, useState } from "react";

function smoothPath(points) {
  if (!points.length) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let path = `M ${points[0].x} ${points[0].y}`;
  for (let index = 0; index < points.length - 1; index += 1) {
    const previous = points[index === 0 ? index : index - 1];
    const current = points[index];
    const next = points[index + 1];
    const after = points[index + 2] || next;
    const cp1x = current.x + (next.x - previous.x) / 6;
    const cp1y = current.y + (next.y - previous.y) / 6;
    const cp2x = next.x - (after.x - current.x) / 6;
    const cp2y = next.y - (after.y - current.y) / 6;
    path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${next.x} ${next.y}`;
  }
  return path;
}

function mapCoords(data, width, height) {
  const max = Math.max(...data.map((point) => point.value), 1);
  const slot = data.length ? width / data.length : width;
  return data.map((point, index) => ({
    ...point,
    x: slot * index + slot / 2,
    y: 16 + (1 - point.value / max) * (height - 36),
  }));
}

function SeriesLayer({ coords, lineId, fillId, stroke, chartHeight, fillOpacity = 0.22 }) {
  const line = smoothPath(coords);
  const area = coords.length
    ? `${line} L ${coords[coords.length - 1].x} ${chartHeight} L ${coords[0].x} ${chartHeight} Z`
    : "";

  return (
    <>
      <defs>
        <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity={fillOpacity} />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      {area ? <path d={area} fill={`url(#${fillId})`} /> : null}
      {line ? (
        <path
          d={line}
          fill="none"
          stroke={stroke}
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      ) : null}
      {coords.map((point) => (
        <circle
          key={`${lineId}-${point.label}-${point.x}`}
          cx={point.x}
          cy={point.y}
          r="4"
          fill="var(--card)"
          stroke={stroke}
          strokeWidth="2"
        />
      ))}
    </>
  );
}

export default function BottlesChart({ series, expenseSeries }) {
  const wrapRef = useRef(null);
  const [width, setWidth] = useState(640);
  const height = 188;
  const bottleData = series?.length ? series : [];
  const expenseData = expenseSeries?.length ? expenseSeries : [];

  useEffect(() => {
    const element = wrapRef.current;
    if (!element) return undefined;
    const measure = () => setWidth(Math.max(element.clientWidth, 280));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const bottleCoords = mapCoords(bottleData, width, height);
  const expenseCoords =
    expenseData.length === bottleData.length
      ? mapCoords(expenseData, width, height)
      : mapCoords(expenseData, width, height);

  const labels = bottleData.length ? bottleData : expenseData;
  const labelStep = labels.length > 12 ? Math.ceil(labels.length / 6) : 1;

  return (
    <div className="chart-wrap">
      <div className="chart-legend">
        <span>
          <i className="chart-swatch chart-swatch--bottles" /> Bottles sold
        </span>
        <span>
          <i className="chart-swatch chart-swatch--expense" /> Expenses (Rs)
        </span>
        <span className="chart-legend-live">
          <i /> Live
        </span>
      </div>
      <div ref={wrapRef}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          width={width}
          height={height}
          role="img"
          aria-label="Bottles sold and expenses chart"
        >
          {expenseCoords.length ? (
            <SeriesLayer
              coords={expenseCoords}
              lineId="expense"
              fillId="expenseFill"
              stroke="var(--expense-chart)"
              chartHeight={height}
              fillOpacity={0.18}
            />
          ) : null}
          {bottleCoords.length ? (
            <SeriesLayer
              coords={bottleCoords}
              lineId="bottles"
              fillId="bottleFill"
              stroke="var(--brand)"
              chartHeight={height}
              fillOpacity={0.26}
            />
          ) : null}
        </svg>
        <div
          className="chart-labels"
          style={{ gridTemplateColumns: `repeat(${Math.max(labels.length, 1)}, 1fr)` }}
        >
          {labels.map((point, index) => (
            <span key={`${point.label}-${index}`}>
              {index % labelStep === 0 ? point.label : ""}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}