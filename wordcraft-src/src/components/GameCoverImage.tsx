import { Daisy, LadybirdArt } from './Ladybird';

interface GameCoverImageProps {
  title: string;
  accentHex: string;
  className?: string;
}

const INK = '#1D1A1A';

function Card({ x, y, w, h = 54, r = 0, fill = '#fff', label, size = 27 }: {
  x: number; y: number; w: number; h?: number; r?: number; fill?: string; label: string; size?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="14" fill={fill} stroke={INK} strokeWidth="3" />
      <text textAnchor="middle" y={size * 0.34} fontSize={size} fontWeight="800" fill={fill === INK ? '#fff' : INK} fontFamily="Gabarito, sans-serif">
        {label}
      </text>
    </g>
  );
}

const Bug = ({ x, y, s }: { x: number; y: number; s: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><LadybirdArt /></g>
);

const ART: Record<string, React.ReactNode> = {
  'Quiz à trous': (
    <>
      <path d="M70 28H330Q354 28 354 52V104Q354 128 330 128H150L112 158L118 128H70Q46 128 46 104V52Q46 28 70 28Z" fill="#fff" />
      <text x="92" y="91" fontSize="38" fontWeight="800" fill={INK} fontFamily="Gabarito, sans-serif">I</text>
      <rect x="112" y="54" width="106" height="48" rx="12" fill="#FFF1C9" stroke={INK} strokeWidth="3" strokeDasharray="8 7" />
      <text x="230" y="91" fontSize="38" fontWeight="800" fill={INK} fontFamily="Gabarito, sans-serif">here.</text>
      <Bug x={52} y={146} s={0.62} />
    </>
  ),
  'Paires de mots': (
    <>
      <path d="M150 88Q200 30 250 112" fill="none" stroke={INK} strokeWidth="4" strokeDasharray="3 11" strokeLinecap="round" />
      <Card x={116} y={92} w={138} h={92} r={-7} label="bridge" size={32} />
      <Card x={284} y={114} w={138} h={92} r={6} label="pont" size={32} />
      <Bug x={172} y={156} s={0.55} />
    </>
  ),
  'Phrases en puzzle': (
    <>
      <Card x={92} y={60} w={92} r={-5} label="She" /><Card x={212} y={52} w={112} r={3} label="reads" /><Card x={322} y={74} w={84} r={-3} label="a lot" />
      <Card x={196} y={128} w={104} r={5} fill={INK} label="reading" size={23} />
      <Bug x={290} y={146} s={0.6} />
    </>
  ),
  'Détective grammaire': (
    <>
      <text x="48" y="106" fontSize="44" fontWeight="800" fill={INK} fontFamily="Gabarito, sans-serif">He</text>
      <path d="M266 146L322 204" stroke={INK} strokeWidth="18" strokeLinecap="round" />
      <circle cx="212" cy="92" r="72" fill="#fff" stroke={INK} strokeWidth="9" />
      <text x="212" y="109" textAnchor="middle" fontSize="50" fontWeight="800" fill="#BF1B33" fontFamily="Gabarito, sans-serif">goed</text>
      <Bug x={56} y={146} s={0.62} />
    </>
  ),
  'Mot juste': (
    <>
      <Card x={200} y={38} w={160} h={44} label="do" size={25} />
      <Card x={200} y={92} w={190} h={52} fill={INK} label="make" size={30} />
      <Card x={200} y={146} w={160} h={44} label="take" size={25} />
      <Bug x={296} y={50} s={0.66} />
    </>
  ),
  'Tri rapide': (
    <>
      <Card x={200} y={48} w={126} h={60} r={-5} label="apple" size={30} />
      <path d="M252 62Q288 74 290 104M278 94L291 108L301 92" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      {[[118, 'a'], [282, 'an']].map(([x, l]) => (
        <g key={l} transform={`translate(${x} 122)`}>
          <path d="M-62 0H62L50 78H-50Z" fill="#fff" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <text y="52" textAnchor="middle" fontSize="42" fontWeight="800" fill={INK} fontFamily="Gabarito, sans-serif">{l}</text>
        </g>
      ))}
      <Bug x={28} y={36} s={0.5} />
    </>
  ),
};

export function GameCoverImage({ title, accentHex, className = '' }: GameCoverImageProps) {
  return (
    <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMax slice" className={className} style={{ background: accentHex }} aria-hidden="true">
      <path d="M0 186Q110 160 220 184T400 172V240H0Z" fill="#6FBF62" />
      <Daisy x={366} y={170} s={0.7} />
      {ART[title]}
      <path d="M0 212Q120 200 230 213T400 206V240H0Z" fill="#3E9B4F" />
    </svg>
  );
}
