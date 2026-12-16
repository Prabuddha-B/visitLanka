const stops = [[6, 17], [86, 10], [166, 22], [246, 10]]

export default function JourneyProgress({ current = 1 }) {
  return (
    <div className="journey flex items-center" role="img" aria-label={`Destination ${current} of 4`}>
      <svg viewBox="0 0 284 32" stroke="currentColor" strokeWidth="1.5" fill="none" aria-hidden="true">
        <path d="M6 17Q50 4 86 10C112 15 134 27 166 22S216 8 246 10Q266 11 284 17" />
        <circle className="marker-halo" cx={stops[current - 1][0]} cy={stops[current - 1][1]}
          r="10" fill="currentColor" stroke="none" />
        {stops.map(([x, y], index) => (
          <circle key={x} cx={x} cy={y} r="5" fill={index + 1 === current ? 'var(--ivory)' : 'var(--jungle)'} />
        ))}
      </svg>
      {String(current).padStart(2, '0')} / 04
    </div>
  )
}
