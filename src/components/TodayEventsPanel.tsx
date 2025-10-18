interface EventItem {
  title: string;
  start: string;
  end?: string;
  description?: string;
}

interface TodayEventsPanelProps {
  events: EventItem[];
}

export default function TodayEventsPanel({ events }: TodayEventsPanelProps) {
  return (
    <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-semibold text-gray-800">Today's Events</h3>
        <span className="text-sm text-gray-500">{events?.length || 0} events</span>
      </div>
      {(!events || events.length === 0) && (
        <div className="text-sm text-gray-500">You have no events today.</div>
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
