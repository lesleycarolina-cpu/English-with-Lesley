// The toolkit's ladybird and meadow, drawn the same way as in ../index.html.
export function LadybirdArt() {
  return (
    <>
      <ellipse cx="60" cy="70" rx="46" ry="40" fill="#D7263D" stroke="#1D1A1A" strokeWidth="4" />
      <path d="M60,32V110M48,10C40,0 30,-4 24,-6M72,10C80,0 90,-4 96,-6" stroke="#1D1A1A" strokeWidth="4" fill="none" strokeLinecap="round" />
      <g fill="#1D1A1A">
        <circle cx="24" cy="-6" r="4.5" /><circle cx="96" cy="-6" r="4.5" /><circle cx="60" cy="26" r="24" />
        <circle cx="39" cy="55" r="8.5" /><circle cx="81" cy="55" r="8.5" /><circle cx="34" cy="86" r="7" /><circle cx="86" cy="86" r="7" />
      </g>
      <circle cx="51" cy="22" r="6" fill="#fff" /><circle cx="69" cy="22" r="6" fill="#fff" />
      <circle cx="52.5" cy="23.5" r="3" fill="#1D1A1A" /><circle cx="70.5" cy="23.5" r="3" fill="#1D1A1A" />
    </>
  );
}

export function Ladybird({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="-4 -14 128 126" className={className} overflow="visible" aria-hidden="true">
      <LadybirdArt />
    </svg>
  );
}

export function Daisy({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0V60" stroke="#256B3A" strokeWidth="5" />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <ellipse key={a} rx="7" ry="13" cy="-14" fill="#fff" transform={`rotate(${a})`} />
      ))}
      <circle r="8" fill="#FFC629" />
    </g>
  );
}

export function Meadow({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 1200 110" preserveAspectRatio="xMidYMax slice" overflow="visible" className={className} aria-hidden="true">
      <path d="M0 48Q300 0 620 44T1200 26V110H0Z" fill="#6FBF62" />
      <Daisy x={150} y={30} s={0.8} /><Daisy x={520} y={28} s={0.65} /><Daisy x={905} y={20} s={0.85} />
      <path d="M0 70Q280 54 600 71T1200 62V112H0Z" fill="#256B3A" />
    </svg>
  );
}
