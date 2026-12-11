import type { TripItinerary } from "@/types/trip";

interface ItineraryResultProps {
  itinerary: TripItinerary;
}

export function ItineraryResult({ itinerary }: ItineraryResultProps) {
  return (
    <section className="card">
      <h2>Your Personalized Itinerary</h2>
      <p>{itinerary.tripSummary}</p>
      <p>
        <strong>Estimated Budget:</strong> {itinerary.totalEstimatedBudget}
      </p>

      <div className="tips">
        <h3>Smart Tips</h3>
        <ul>
          {itinerary.tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </div>

      <div className="days">
        {itinerary.days.map((day) => (
          <article key={day.day} className="dayCard">
            <h3>
              Day {day.day}: {day.theme}
            </h3>
            <ul>
              {day.activities.map((activity) => (
                <li key={`${day.day}-${activity.time}-${activity.title}`}>
                  <strong>{activity.time}:</strong> {activity.title} -{" "}
                  {activity.description} ({activity.estimatedCost})
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
