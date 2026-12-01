// A dim colour field in the art palette. Stands
// where a mural photograph will eventually go. Deliberately low contrast:
// it is a ground for type, not a picture.
const BLOOMS = [
  { c: '240,146,42', x: '22%', y: '-18%', s: '38vw', a: 0.30 }, // amber
  { c: '198,47,52', x: '58%', y: '2%', s: '34vw', a: 0.34 },    // crimson
  { c: '141,96,196', x: '44%', y: '34%', s: '30vw', a: 0.26 },  // violet
  { c: '226,78,132', x: '72%', y: '38%', s: '26vw', a: 0.18 },  // coral
  { c: '47,90,64', x: '2%', y: '46%', s: '30vw', a: 0.22 },     // brand green
];

export function ArtField() {
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden bg-brand-900">
      {BLOOMS.map((b, i) => (
        <div
          key={i}
          className="absolute rounded-full"
          style={{
            left: b.x,
            top: b.y,
            width: b.s,
            height: b.s,
            filter: 'blur(70px)',
            background: `radial-gradient(circle, rgba(${b.c},${b.a}) 0%, rgba(${b.c},0) 70%)`,
          }}
        />
      ))}
    </div>
  );
}
