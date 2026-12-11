# AI Travel Planner (Basic Structure)

A starter AI-powered travel itinerary app built with Next.js, TypeScript, and Gemini API integration.

## Tech Stack

- Next.js (App Router)
- TypeScript
- Gemini API (`@google/genai`)
- Zod (request validation)

## Features Included

- User form for destination, duration, budget, interests, and notes
- API route at `src/app/api/itinerary/route.ts` for itinerary generation
- Gemini integration with fallback mock itinerary if API key is missing
- Typed travel models for consistent structured data
- Responsive UI for itinerary display and real-time trip customization

## Project Structure

```text
src/
  app/
    api/itinerary/route.ts
    layout.tsx
    page.tsx
    globals.css
  components/
    trip-planner-form.tsx
    itinerary-result.tsx
  lib/
    gemini.ts
  types/
    trip.ts
```

## Setup

1. Install dependencies:

```bash
npm install
```

2. Add environment variables:

```bash
cp .env.example .env.local
```

3. Add your Gemini key and MongoDB connection string in `.env.local`:

```env
GEMINI_API_KEY=your_api_key_here
MONGODB_URI=mongodb+srv://username:password@cluster.example.mongodb.net/mydatabase?retryWrites=true&w=majority
# Optional: use a custom database name
# MONGODB_DB=ai-travel-planner
```

4. Run development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).
