/** Bougainvillea petals from the photos, drifting down. Fixed numbers, so every render matches. */
const petals = [
  // left %, size px, seconds to fall, seconds already fallen, sideways drift vw
  [3, 13, 19, 3, 8], [11, 9, 25, 17, -6], [20, 11, 22, 9, -12], [50, 8, 28, 24, 16],
  [81, 9, 26, 5, 10], [89, 12, 23, 19, -8], [96, 11, 27, 12, -10],
];

export default function Petals() {
  return (
    <div className="petals" aria-hidden="true">
      {petals.map(([left, size, time, fallen, drift]) => (
        <i
          key={left}
          style={{
            left: `${left}%`, width: size, animationDuration: `${time}s`, animationDelay: `-${fallen}s`,
            "--drift": `${drift}vw`,
          } as React.CSSProperties}
        >
          <b style={{ animationDelay: `-${fallen / 2}s` }} />
        </i>
      ))}
    </div>
  );
}
