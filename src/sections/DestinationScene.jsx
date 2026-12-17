import JourneyProgress from '../components/JourneyProgress'
import ScrollIndicator from '../components/ScrollIndicator'

export function SceneControls({ chapter, next }) {
  return (
    <div className="indicators flex items-center justify-between">
      <ScrollIndicator destination={next} />
      <JourneyProgress current={chapter} />
    </div>
  )
}

// Used by the earlier Hero component. Edit IslandJourney.jsx for the current Atlas scenes.
export default function DestinationScene({ destination, ref, enhanced }) {
  const { id, chapter, category, name, tagline, image, alt, desktop, mobile, gradient, next } = destination
  const first = chapter === 1
  const Heading = first ? 'h1' : 'h2'
  const style = {
    '--desktop-position': desktop,
    '--mobile-position': mobile,
    '--left-shade': gradient.left,
    '--top-shade': gradient.top,
    '--portrait-shade': gradient.portrait,
  }

  return (
    <section ref={ref} id={id} style={style} className="hero relative isolate grid"
      aria-labelledby={id + '-title'}>
      <div className="scenery absolute inset-0 -z-10 overflow-hidden">
        <img className="landscape size-full object-cover" alt={alt}
          src={import.meta.env.BASE_URL + 'images/' + image}
          onError={event => { event.currentTarget.hidden = true }}
          loading={first || enhanced ? 'eager' : 'lazy'} fetchPriority={first ? 'high' : 'auto'} />
        <div className="shade absolute inset-0" />
      </div>
      <div className="hero-copy">
        <p className="greeting flex items-center">
          {first ? (
            <span className="greeting-inner flex items-center">
              <span lang="si">ආයුබෝවන්</span> / <span>{category}</span>
            </span>
          ) : <span>{category}</span>}
        </p>
        <Heading id={id + '-title'}><span className="block">{name}</span></Heading>
        <p className="tagline italic"><span className="block">{tagline}</span></p>
      </div>
      {!enhanced && <SceneControls chapter={chapter} next={next} />}
    </section>
  )
}
