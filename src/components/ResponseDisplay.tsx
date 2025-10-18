import { CheckCircle2, Calendar, Clock, AlertCircle } from 'lucide-react';

interface ResponseDisplayProps {
  data: any;
}

export default function ResponseDisplay({ data }: ResponseDisplayProps) {
  if (!data) return null;

  const { transcription, intent, responseText, calendarData, error } = data;

  const hasTranscript = Boolean(transcription);
  const hasResponse = Boolean(responseText);

  return (
    <div className="w-full max-w-3xl mx-auto space-y-5 animate-fade-in">
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 flex items-start gap-4">
          <AlertCircle className="w-6 h-6 text-red-500 flex-shrink-0 mt-1" />
          <div>
            <h3 className="text-lg font-semibold text-red-800">Error</h3>
            <p className="text-red-600 mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* Combined Request & Response card when both exist */}
      {hasTranscript && hasResponse && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-lg">
          <h3 className="text-base font-semibold text-gray-800 mb-4">Request & Response</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-1">You said</h4>
              <p className="text-gray-800 leading-relaxed">{transcription}</p>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-1">Response</h4>
              <p className="text-gray-800 leading-relaxed">{responseText}</p>
            </div>
          </div>
        </div>
      )}

      {/* If only transcript exists, show transcript card */}
      {!hasResponse && hasTranscript && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-lg">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">You said</h3>
          <p className="text-lg text-gray-800 leading-relaxed">{transcription}</p>
        </div>
      )}

      {intent && intent.intent !== 'unknown' && (
        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-200 rounded-2xl p-6 shadow-lg">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-blue-900">
                {intent.intent === 'create_event' ? 'Creating Event' : 'Checking Calendar'}
              </h3>
              <p className="text-sm text-blue-600">Intent recognized</p>
            </div>
          </div>

          {intent.title && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-gray-700">
                <span className="font-medium">Event:</span>
                <span>{intent.title}</span>
              </div>
              {intent.date && (
                <div className="flex items-center gap-2 text-gray-700">
                  <Calendar className="w-4 h-4" />
                  <span>{intent.date}</span>
                </div>
              )}
              {intent.time && (
                <div className="flex items-center gap-2 text-gray-700">
                  <Clock className="w-4 h-4" />
                  <span>{intent.time}</span>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* If only response exists, show response card */}
      {!hasTranscript && hasResponse && (
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 rounded-2xl p-6 shadow-lg">
          <div className="flex items-start gap-4">
            <CheckCircle2 className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
            <div>
              <h3 className="text-lg font-semibold text-green-900 mb-2">Response</h3>
              <p className="text-gray-700 leading-relaxed">{responseText}</p>
            </div>
          </div>

          {calendarData && calendarData.eventLink && (
            <a
              href={calendarData.eventLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              View in Google Calendar
            </a>
          )}
        </div>
      )}

      {calendarData && calendarData.events && calendarData.events.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-lg">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Calendar Events</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {calendarData.events.map((event: any, index: number) => {
              const d = new Date(event.start);
              const when = d.toLocaleString(undefined, {
                weekday: 'short', month: 'short', day: 'numeric',
                hour: 'numeric', minute: '2-digit'
              });
              return (
                <div key={index} className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Calendar className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-800 leading-snug">{event.title}</h4>
                      <p className="text-sm text-gray-600 mt-1">{when}</p>
                      {event.description && (
                        <p className="text-sm text-gray-500 mt-2">{event.description}</p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
