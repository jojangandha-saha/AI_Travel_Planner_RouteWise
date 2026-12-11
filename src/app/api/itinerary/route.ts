import { NextResponse } from "next/server";
import { z } from "zod";
import { getGeminiClient } from "@/lib/gemini";
import { saveItinerary } from "@/lib/mongodb";
import type { TripItinerary, TripPreference } from "@/types/trip";

const requestSchema = z.object({
  destination: z.string().min(2),
  durationDays: z.number().int().min(1).max(30),
  budgetTier: z.enum(["low", "medium", "high"]),
  interests: z.array(z.string()).min(1),
  travelStyle: z.string().min(2),
  notes: z.string().optional(),
});

const systemPrompt = `
You are an expert travel planner.
Generate a JSON object only (no markdown) with this shape:
{
  "tripSummary": string,
  "totalEstimatedBudget": string,
  "tips": string[],
  "days": [
    {
      "day": number,
      "theme": string,
      "activities": [
        {
          "time": string,
          "title": string,
          "description": string,
          "estimatedCost": string
        }
      ]
    }
  ]
}
Keep recommendations practical and budget-aware.
`;

function createFallbackItinerary(input: TripPreference): TripItinerary {
  return {
    tripSummary: `${input.durationDays}-day ${input.travelStyle} trip in ${input.destination}.`,
    totalEstimatedBudget:
      input.budgetTier === "low"
        ? "Budget-friendly"
        : input.budgetTier === "medium"
          ? "Moderate"
          : "Premium",
    tips: [
      "Book key attractions in advance.",
      "Keep buffer time between activities.",
      "Check local transport passes for savings.",
    ],
    days: Array.from({ length: input.durationDays }, (_, index) => ({
      day: index + 1,
      theme: "Explore and local experiences",
      activities: [
        {
          time: "Morning",
          title: "City orientation",
          description: "Visit a central landmark and nearby neighborhood.",
          estimatedCost: "$",
        },
        {
          time: "Afternoon",
          title: "Interest-based activity",
          description: `Focus on ${input.interests[0]} and local highlights.`,
          estimatedCost: "$$",
        },
        {
          time: "Evening",
          title: "Local food and walk",
          description: "Enjoy a popular food district and relaxed evening stroll.",
          estimatedCost: "$$",
        },
      ],
    })),
  };
}

export async function POST(req: Request) {
  try {
    const payload = await req.json();
    const parsed = requestSchema.safeParse(payload);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request payload." },
        { status: 400 },
      );
    }

    const input = parsed.data;
    const geminiClient = getGeminiClient();

    const prompt = `
Plan a trip with these preferences:
- Destination: ${input.destination}
- Duration: ${input.durationDays} days
- Budget tier: ${input.budgetTier}
- Interests: ${input.interests.join(", ")}
- Travel style: ${input.travelStyle}
- Additional notes: ${input.notes ?? "None"}
`;

    let itinerary: TripItinerary;
    let source: "gemini" | "fallback" = "fallback";

    if (geminiClient) {
      const response = await geminiClient.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `${systemPrompt}\n\n${prompt}`,
      });

      const text = response.text ?? "";

      try {
        itinerary = JSON.parse(text) as TripItinerary;
        source = "gemini";
      } catch {
        itinerary = createFallbackItinerary(input);
      }
    } else {
      itinerary = createFallbackItinerary(input);
    }

    await saveItinerary(input, itinerary, source).catch((error) => {
      console.error("MongoDB persistence failed:", error);
    });

    return NextResponse.json({ itinerary });
  } catch {
    return NextResponse.json(
      { error: "Failed to generate itinerary. Please try again." },
      { status: 500 },
    );
  }
}
