"use client";

import { useState } from "react";

// Add or remove places in these lists whenever you want
const destinations = [
  "Goa",
  "Kerala",
  "Manali",
  "Ooty",
  "Munnar",
  "Kodaikanal",
  "Jaipur",
  "Rishikesh",
  "Andaman",
  "Kashmir",
  "Darjeeling",
  "Pondicherry",
  "Dubai",
  "Singapore",
  "Thailand",
  "Maldives",
  "Bali",
];

const startCities = [
  "Chennai",
  "Bengaluru",
  "Hyderabad",
  "Mumbai",
  "Delhi",
  "Kolkata",
  "Pune",
  "Kochi",
  "Coimbatore",
  "Madurai",
  "Tiruchirappalli",
  "Salem",
  "Tirunelveli",
  "Ahmedabad",
];

export default function PlanTrip() {
  const [destinationChoice, setDestinationChoice] = useState("");
  const [customDestination, setCustomDestination] = useState("");
  const [startChoice, setStartChoice] = useState("");
  const [customStart, setCustomStart] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [travelers, setTravelers] = useState("2");
  const [budget, setBudget] = useState("");
  const [style, setStyle] = useState("Adventure");

  function handleSubmit(e) {
    e.preventDefault();

    const destination =
      destinationChoice === "Other"
        ? customDestination.trim()
        : destinationChoice;

    const startLocation =
      startChoice === "Other" ? customStart.trim() : startChoice;

    if (!destination || !startLocation) {
      return;
    }

    const tripDetails = {
      destination,
      startLocation,
      startDate,
      endDate,
      travelers,
      budget,
      style,
    };

    sessionStorage.setItem("tripDetails", JSON.stringify(tripDetails));
    window.location.href = "/itinerary";
  }

  return (
    <main className="plan-page">
      <div className="plan-container">

        <h1>Plan Your Dream Trip ✈️</h1>

        <p className="plan-description">
          Tell us about your travel preferences.
          We'll help you create your perfect journey.
        </p>

        <form onSubmit={handleSubmit}>

          <div className="form-group">
            <label>Destination</label>
            <select
              value={destinationChoice}
              onChange={(e) => setDestinationChoice(e.target.value)}
              required
            >
              <option value="" disabled>Select a destination</option>
              {destinations.map((place) => (
                <option key={place} value={place}>{place}</option>
              ))}
              <option value="Other">Other (type your own)</option>
            </select>
          </div>

          {destinationChoice === "Other" && (
            <div className="form-group">
              <label>Your Destination</label>
              <input
                type="text"
                placeholder="Example: Coorg, Paris"
                value={customDestination}
                onChange={(e) => setCustomDestination(e.target.value)}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label>Starting Location</label>
            <select
              value={startChoice}
              onChange={(e) => setStartChoice(e.target.value)}
              required
            >
              <option value="" disabled>Select your starting city</option>
              {startCities.map((city) => (
                <option key={city} value={city}>{city}</option>
              ))}
              <option value="Other">Other (type your own)</option>
            </select>
          </div>

          {startChoice === "Other" && (
            <div className="form-group">
              <label>Your Starting City</label>
              <input
                type="text"
                placeholder="Example: Vellore"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                required
              />
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label>Departure Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Return Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                min={startDate || undefined}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Number of Travellers</label>
            <select
              value={travelers}
              onChange={(e) => setTravelers(e.target.value)}
            >
              <option value="1">1 Person</option>
              <option value="2">2 People</option>
              <option value="3">3 People</option>
              <option value="4">4 People</option>
              <option value="5">5 People</option>
              <option value="6">6+ People</option>
            </select>
          </div>

          <div className="form-group">
            <label>Total Budget (₹)</label>
            <input
              type="number"
              placeholder="Example: 15000"
              min="1"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Travel Style</label>
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value)}
            >
              <option>Adventure</option>
              <option>Relaxation</option>
              <option>Family Trip</option>
              <option>Romantic</option>
              <option>Solo Travel</option>
              <option>Budget Travel</option>
            </select>
          </div>

          <button type="submit" className="generate-button">
            Generate My Trip ✨
          </button>

        </form>
      </div>
    </main>
  );
}
