export default function Logo() {
  return (
    <a href="index.html" className="brand flex items-center">
      <svg viewBox="0 0 104 56" fill="none" stroke="var(--gold)" aria-hidden="true">
        <path d="M31 39a21 21 0 0 1 42 0" strokeWidth="2" />
        {Array.from({ length: 11 }, (_, i) => (
          <path key={i} d={i === 5 ? 'M52 12V2' : 'M52 12V5'}
            transform={`rotate(${(i - 5) * 16} 52 39)`} strokeWidth="1.6" />
        ))}
        <path fill="var(--gold)" stroke="none" d="M0 48Q23 31 52 43Q79 31 104 48Q80 36 55 45Q70 52 81 53C53 54 36 28 0 48Z" />
      </svg>
      VisitLanka
    </a>
  )
}
