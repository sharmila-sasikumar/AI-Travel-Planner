import { GoogleGenAI } from "@google/genai";

// The server tries these models in order. If the first one is busy,
// it tries the next one.
const MODELS = ["gemini-3.5-flash-lite", "gemini-3.5-flash"];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Try each model up to 2 times when Google says "busy" (503) or "limit" (429)
async function generateWithRetry(ai, prompt) {
  let lastError;

  for (const model of MODELS) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        return await ai.models.generateContent({
          model,
          contents: prompt,
          config: { responseMimeType: "application/json" },
        });
      } catch (err) {
        lastError = err;
        const status = err?.status;
        if (status !== 503 && status !== 429) {
          throw err; // a different error, do not retry
        }
        await wait(1500 * attempt);
      }
    }
  }

  throw lastError;
}

export async function POST(request) {
  const trip = await request.json();

  // 1. Check the input on the server
  if (!trip.destination || !trip.budget) {
    return Response.json(
      { error: "Destination and budget are required." },
      { status: 400 }
    );
  }

  if (!process.env.GEMINI_API_KEY) {
    return Response.json(
      { error: "GEMINI_API_KEY is missing in .env.local" },
      { status: 500 }
    );
  }

  // 2. Count the trip days (minimum 1, maximum 7)
  const start = new Date(trip.startDate);
  const end = new Date(trip.endDate);
  let numDays = Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1;
  if (!numDays || numDays < 1) numDays = 3;
  if (numDays > 7) numDays = 7;

  const destination = String(trip.destination).slice(0, 60);
  const startLocation = String(trip.startLocation || "").slice(0, 60);
  const style = String(trip.style || "Adventure").slice(0, 30);

  const travellers = Number(trip.travelers) || 1;
  const perPersonBudget = Math.round(Number(trip.budget) / travellers);

  // 3. Write the instruction (prompt) for Gemini
  const prompt = `
You are a travel planner. Create a ${numDays}-day trip plan.

Trip details:
- Destination: ${destination}
- Starting from: ${startLocation}
- Number of travellers: ${travellers}
- Total budget: ${trip.budget} INR (about ${perPersonBudget} INR per person)
- Travel style: ${style}

Rules:
- Return ONLY valid JSON, nothing else.
- Use exactly this format:
{
  "title": "Your ${destination} Adventure",
  "days": [
    {
      "day": 1,
      "title": "short title for the day",
      "places": [
        ["09:00 AM", "Place name", "One short sentence about what to do.", "one emoji", 500]
      ]
    }
  ]
}
- The last item of each place is the estimated cost PER PERSON in INR, as a plain number (use 0 if it is free).
- Include food, entry tickets, local transport and activities in these costs.
- Give exactly ${numDays} days, numbered 1 to ${numDays}.
- Give 3 places for each day.
- Use real places that exist in ${destination}.
- Keep the total of all costs for one person within ${perPersonBudget} INR.
`;

  // 4. Call Gemini
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const response = await generateWithRetry(ai, prompt);

    const itinerary = JSON.parse(response.text);

    // 5. Check the answer before sending it to the page
    if (!itinerary.days || !Array.isArray(itinerary.days)) {
      throw new Error("AI returned an unexpected format.");
    }

    // Make sure every place has a number as its cost
    itinerary.days = itinerary.days.map((day) => ({
      ...day,
      places: (day.places || []).map((place) => [
        place[0],
        place[1],
        place[2],
        place[3],
        Math.max(0, Math.round(Number(place[4]) || 0)),
      ]),
    }));

    return Response.json(itinerary);
  } catch (err) {
    console.error("Gemini error:", err);

    const busy = err?.status === 503 || err?.status === 429;
    return Response.json(
      {
        error: busy
          ? "The AI is very busy right now. Please wait a minute and try again."
          : "Could not generate the trip. Please try again.",
      },
      { status: 500 }
    );
  }
}
