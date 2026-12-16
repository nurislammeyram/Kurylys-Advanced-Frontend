/** Decorative miniature of the product's main screen: work bars and the plumb line of "today". */
const bars = [
  { top: 14, left: 4, width: 30, done: 100 },
  { top: 27, left: 16, width: 34, done: 100 },
  { top: 40, left: 34, width: 44, done: 58 },
  { top: 53, left: 47, width: 36, done: 35 },
  { top: 66, left: 64, width: 30, done: 0 },
];

export function PlumbLineScene() {
  return (
    <div className="scene" aria-hidden="true">
      {bars.map((bar) => (
        <div
          key={bar.top}
          className="scene-bar"
          style={{ top: `${bar.top}%`, left: `${bar.left}%`, width: `${bar.width}%` }}
        >
          <span style={{ width: `${bar.done}%` }} />
        </div>
      ))}
      <svg className="scene-plumb" viewBox="0 0 40 400" preserveAspectRatio="xMidYMin meet">
        <path d="M20 0v338" stroke="#fff" strokeWidth="1.5" />
        <path d="M10 338h20v12l-10 26-10-26z" fill="#ffc21a" />
      </svg>
    </div>
  );
}
