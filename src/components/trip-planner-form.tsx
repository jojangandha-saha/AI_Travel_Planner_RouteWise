"use client";

import { useState } from "react";
import type { BudgetTier, TripItinerary } from "@/types/trip";
import { ItineraryResult } from "@/components/itinerary-result";

const interestOptions = [
  "Food",
  "Adventure",
  "History",
  "Nature",
  "Shopping",
  "Nightlife",
];

export function TripPlannerForm() {
  const [destination, setDestination] = useState("");
  const [durationDays, setDurationDays] = useState(4);
  const [budgetTier, setBudgetTier] = useState<BudgetTier>("medium");
  const [interests, setInterests] = useState<string[]>(["Food", "Nature"]);
  const [travelStyle, setTravelStyle] = useState("Balanced");
  const [notes, setNotes] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [itinerary, setItinerary] = useState<TripItinerary | null>(null);

  function toggleInterest(interest: string) {
    setInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((item) => item !== interest)
        : [...prev, interest],
    );
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsLoading(true);
    setItinerary(null);

    try {
      const response = await fetch("/api/itinerary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destination,
          durationDays,
          budgetTier,
          interests,
          travelStyle,
          notes,
        }),
      });

      const data = (await response.json()) as {
        itinerary?: TripItinerary;
        error?: string;
      };

      if (!response.ok || !data.itinerary) {
        throw new Error(data.error ?? "Unable to create itinerary.");
      }

      setItinerary(data.itinerary);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Something went wrong.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="planner">
      <section className="card">
        <h2>Plan Your Trip</h2>
        <form onSubmit={onSubmit} className="formGrid">
          <label>
            Destination
            <input
              value={destination}
              onChange={(event) => setDestination(event.target.value)}
              placeholder="Tokyo, Japan"
              required
            />
          </label>

          <label>
            Trip Duration (days)
            <input
              type="number"
              min={1}
              max={30}
              value={durationDays}
              onChange={(event) => setDurationDays(Number(event.target.value))}
              required
            />
          </label>

          <label>
            Budget
            <select
              value={budgetTier}
              onChange={(event) => setBudgetTier(event.target.value as BudgetTier)}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </label>

          <label>
            Travel Style
            <input
              value={travelStyle}
              onChange={(event) => setTravelStyle(event.target.value)}
              placeholder="Relaxed / Fast-paced / Family"
              required
            />
          </label>

          <label className="fullWidth">
            Additional Notes
            <textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Dietary preferences, must-visit places, etc."
              rows={3}
            />
          </label>

          <fieldset className="fullWidth">
            <legend>Interests</legend>
            <div className="chips">
              {interestOptions.map((interest) => (
                <button
                  type="button"
                  key={interest}
                  className={interests.includes(interest) ? "chip active" : "chip"}
                  onClick={() => toggleInterest(interest)}
                >
                  {interest}
                </button>
              ))}
            </div>
          </fieldset>

          <button
            type="submit"
            disabled={isLoading || interests.length === 0}
            className="fullWidth primaryButton"
          >
            {isLoading ? "Generating itinerary..." : "Generate Itinerary"}
          </button>
        </form>
        {error && <p className="error">{error}</p>}
      </section>

      {itinerary && <ItineraryResult itinerary={itinerary} />}
    </div>
  );
}
