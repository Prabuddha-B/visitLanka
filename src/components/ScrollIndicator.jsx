export default function ScrollIndicator({ destination }) {
  return (
    <a href={destination} className="explore flex items-center uppercase">
      <svg viewBox="0 0 54 54" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <circle cx="27" cy="27" r="26" />
        <path d="M27 15V38M19 30L27 38L35 30" />
      </svg>
      Scroll to explore
    </a>
  )
}
