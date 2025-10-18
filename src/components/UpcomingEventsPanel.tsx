interface EventItem {
  title: string;
  start: string;
  end?: string;
  description?: string;
}

interface UpcomingEventsPanelProps {
  events: EventItem[];
}

export default function UpcomingEventsPanel({ events }: UpcomingEventsPanelProps) {
  return (
    <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-800 mb-3">Upcoming Events</h3>
      {(!events || events.length === 0) && (
        <div className="text-sm text-gray-500">No upcoming events found.</div>
      )}
      <div className="space-y-3">
        {events && events.map((event, idx) => (
          <div key={idx} className="p-4 bg-white rounded-lg border">
            <div className="font-semibold text-gray-800">{event.title}</div>
            <div className="text-sm text-gray-600 mt-1">{new Date(event.start).toLocaleString()}</div>
            {event.description && (
              <div className="text-sm text-gray-500 mt-2">{event.description}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
