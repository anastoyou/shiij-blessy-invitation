/** Small hearts and bougainvillea petals, drifting down. Fixed numbers, so every render matches. */
const petals = [
  // left %, size px, seconds to fall, seconds already fallen, sideways drift vw
  [3, 13, 19, 3, 8], [11, 9, 25, 17, -6], [20, 11, 22, 9, -12], [50, 8, 28, 24, 16],
  [81, 9, 26, 5, 10], [89, 12, 23, 19, -8], [96, 11, 27, 12, -10],
];
const hearts = [
  [7, 17, 17, 11, 6], [15, 13, 21, 2, -5], [29, 15, 24, 19, -8], [42, 12, 20, 7, 9],
  [63, 13, 23, 15, -9], [74, 16, 19, 1, 7], [85, 14, 22, 12, -6], [93, 18, 18, 8, -7],
];
const falling = [...petals.map((p) => ["petal", p] as const), ...hearts.map((h) => ["heart", h] as const)];

export default function Petals() {
  return (
    <div className="petals" aria-hidden="true">
      {falling.map(([shape, [left, size, time, fallen, drift]]) => (
        <i
          key={left}
          className={shape}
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
