import React from 'react';

interface StandStats {
  power: string;
  speed: string;
  range: string;
  durability: string;
  precision: string;
  potential: string;
}

interface Props {
  stats: StandStats;
}

const statToValue = (stat: string): number => {
  switch (stat.toUpperCase()) {
    case 'A': return 100;
    case 'B': return 80;
    case 'C': return 60;
    case 'D': return 40;
    case 'E': return 20;
    default: return 0;
  }
};

export const StandRadarChart: React.FC<Props> = ({ stats }) => {
  const values = [
    statToValue(stats.power),
    statToValue(stats.speed),
    statToValue(stats.range),
    statToValue(stats.durability),
    statToValue(stats.precision),
    statToValue(stats.potential),
  ];

  const labels = ['破坏力', '速度', '射程距离', '持续力', '精密动作性', '成长性'];
  const labelsJp = ['破壊力', 'スピード', '射程距離', '持続力', '精密動作性', '成長性'];

  const size = 300;
  const center = size / 2;
  const radius = size * 0.35;

  const getPoint = (index: number, value: number) => {
    const angle = (index * 60 - 90) * (Math.PI / 180);
    const r = (value / 100) * radius;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle),
    };
  };

  const points = values.map((v, i) => getPoint(i, v));
  const polygonPath = points.map(p => `${p.x},${p.y}`).join(' ');

  return (
    <div 
      className="relative w-[300px] h-[300px] flex items-center justify-center rounded-full border-4 border-black shadow-[8px_8px_0px_#000]"
      style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Background Circles */}
        {[0.2, 0.4, 0.6, 0.8, 1].map((scale, i) => (
          <circle
            key={i}
            cx={center}
            cy={center}
            r={radius * scale}
            fill="none"
            stroke="black"
            strokeWidth="1"
            strokeDasharray={i === 4 ? "0" : "4 4"}
          />
        ))}

        {/* Axis Lines */}
        {[0, 60, 120, 180, 240, 300].map((angle, i) => {
          const rad = (angle - 90) * (Math.PI / 180);
          return (
            <line
              key={i}
              x1={center}
              y1={center}
              x2={center + radius * Math.cos(rad)}
              y2={center + radius * Math.sin(rad)}
              stroke="black"
              strokeWidth="1"
            />
          );
        })}

        {/* Data Polygon */}
        <polygon
          points={polygonPath}
          fill="rgba(255, 20, 147, 0.4)"
          stroke="#FF1493"
          strokeWidth="3"
        />

        {/* Labels */}
        {labels.map((label, i) => {
          const angle = (i * 60 - 90) * (Math.PI / 180);
          const x = center + (radius + 35) * Math.cos(angle);
          const y = center + (radius + 35) * Math.sin(angle);
          return (
            <g key={i} className="font-bold">
              <text
                x={x}
                y={y - 8}
                textAnchor="middle"
                fontSize="12"
                fill="black"
                className="font-black"
              >
                {label}
              </text>
              <text
                x={x}
                y={y + 6}
                textAnchor="middle"
                fontSize="10"
                fill="#666"
                className="italic"
              >
                {labelsJp[i]}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
