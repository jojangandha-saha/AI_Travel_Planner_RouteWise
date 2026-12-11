import { TripPlannerForm } from "@/components/trip-planner-form";

export default function Home() {
  return (
    <main className="container">
      <header className="hero">
        <h1>AI Travel Planner</h1>
        <p>
          Build personalized travel itineraries with Gemini based on your
          budget, interests, and trip duration.
        </p>
      </header>
      <TripPlannerForm />
    </main>
  );
}
