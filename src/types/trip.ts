export type BudgetTier = "low" | "medium" | "high";

export interface TripPreference {
  destination: string;
  durationDays: number;
  budgetTier: BudgetTier;
  interests: string[];
  travelStyle: string;
  notes?: string;
}

export interface ItineraryActivity {
  time: string;
  title: string;
  description: string;
  estimatedCost: string;
}

export interface DayPlan {
  day: number;
  theme: string;
  activities: ItineraryActivity[];
}

export interface TripItinerary {
  tripSummary: string;
  totalEstimatedBudget: string;
  tips: string[];
  days: DayPlan[];
}
