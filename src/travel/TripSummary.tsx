import type { Trip } from './model'
import { summary } from './tripDocument'

const calendar = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeZone: 'UTC',
})
export function TripSummary({ trip }: { trip: Trip }) {
  const info = summary(trip)
  return (
    <div className="journalSummary">
      <span>
        {calendar.format(new Date(info.start))}
        {info.duration > 1 && ' – ' + calendar.format(new Date(info.end))}
      </span>
      <span>
        {info.duration} {info.duration === 1 ? 'day' : 'days'}
      </span>
      <span>
        {info.stops} {info.stops === 1 ? 'stop' : 'stops'}
      </span>
    </div>
  )
}
