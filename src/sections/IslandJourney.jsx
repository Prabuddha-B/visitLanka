import { useLayoutEffect, useRef, useState } from 'react'
import { destinations, sigiriya } from '../data/destinations'
import useJourneyAnimation from '../hooks/useJourneyAnimation'
import Hero from './Hero'
import DestinationScene, { SceneControls } from './DestinationScene'

const desktop = window.matchMedia(
  '(min-width: 1024px) and (min-height: 560px) and (orientation: landscape) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
)
const chapters = [sigiriya, ...destinations]

export default function IslandJourney() {
  const viewport = useRef(null)
  const [enhanced, setEnhanced] = useState(desktop.matches)
  const [active, setActive] = useState(0)

  useLayoutEffect(() => {
    const change = () => setEnhanced(desktop.matches)
    desktop.addEventListener('change', change)
    return () => desktop.removeEventListener('change', change)
  }, [])

  useJourneyAnimation(viewport, enhanced, setActive)

  return (
    <div ref={viewport} className="island">
      <Hero enhanced={enhanced} />
      {destinations.map(destination => (
        <DestinationScene key={destination.id} destination={destination} enhanced={enhanced} />
      ))}
      {enhanced && <SceneControls chapter={active + 1} next={chapters[active].next} />}
    </div>
  )
}
