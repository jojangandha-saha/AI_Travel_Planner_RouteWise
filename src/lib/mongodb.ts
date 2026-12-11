import { MongoClient, type Collection } from "mongodb";
import type { TripItinerary, TripPreference } from "@/types/trip";

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

interface SavedItinerary {
  preference: TripPreference;
  itinerary: TripItinerary;
  source: "gemini" | "fallback";
  createdAt: Date;
}

const getClient = async (): Promise<MongoClient> => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("Missing MONGODB_URI environment variable.");
  }

  if (!global._mongoClientPromise) {
    global._mongoClientPromise = new MongoClient(uri).connect();
  }

  return global._mongoClientPromise;
};

export async function getItineraryCollection(): Promise<Collection<SavedItinerary>> {
  const client = await getClient();
  const dbName = process.env.MONGODB_DB ?? "ai-travel-planner";
  return client.db(dbName).collection<SavedItinerary>("itineraries");
}

export async function saveItinerary(
  preference: TripPreference,
  itinerary: TripItinerary,
  source: SavedItinerary["source"],
): Promise<string> {
  const collection = await getItineraryCollection();
  const result = await collection.insertOne({
    preference,
    itinerary,
    source,
    createdAt: new Date(),
  });
  return result.insertedId.toString();
}
