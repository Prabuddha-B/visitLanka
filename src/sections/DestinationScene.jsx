import JourneyProgress from '../components/JourneyProgress'
import ScrollIndicator from '../components/ScrollIndicator'

export default function DestinationScene({ destination, ref }) {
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
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <img className="landscape size-full object-cover" alt={alt}
          src={import.meta.env.BASE_URL + 'images/' + image}
          loading={first ? 'eager' : 'lazy'} fetchPriority={first ? 'high' : 'auto'} />
        <div className="shade absolute inset-0" />
      </div>
      <div className="hero-copy">
        <p className="greeting flex items-center">
          {first && <><span lang="si">ආයුබෝවන්</span> / </>}
          <span>{category}</span>
        </p>
        <Heading id={id + '-title'}>{name}</Heading>
        <p className="tagline italic">{tagline}</p>
      </div>
      <div className="indicators flex items-center justify-between">
        <ScrollIndicator destination={next} />
        <JourneyProgress current={chapter} />
      </div>
    </section>
  )
}
