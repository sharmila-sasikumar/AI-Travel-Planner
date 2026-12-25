"use client";

import { useState, useEffect } from "react";

export default function Itinerary() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [trip, setTrip] = useState(null);
  const [itinerary, setItinerary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const saved = sessionStorage.getItem("tripDetails");

    if (!saved) {
      setLoading(false);
      return;
    }

    const tripDetails = JSON.parse(saved);
    setTrip(tripDetails);

    async function loadItinerary() {
      try {
        const response = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(tripDetails),
        });

        const data = await response.json();

        if (!response.ok) {
          setError(data.error || "Something went wrong.");
        } else {
          setItinerary(data);
        }
      } catch (err) {
        setError("Could not connect to the server.");
      } finally {
        setLoading(false);
      }
    }

    loadItinerary();
  }, []);

  if (loading) {
    return (
      <main className="itinerary-page">
        <div className="itinerary-container">
          <div className="itinerary-header">
            <h1>Creating your trip... ✨</h1>
          </div>
        </div>
      </main>
    );
  }

  if (!trip || error || !itinerary || !itinerary.days || itinerary.days.length === 0) {
    return (
      <main className="itinerary-page">
        <div className="itinerary-container">
          <div className="itinerary-header">
            <h1>No trip found 😕</h1>
            <p>{error || "Please fill the trip form first."}</p>
          </div>
          <button
            className="back-button"
            onClick={() => (window.location.href = "/plan")}
          >
            ← Plan a Trip
          </button>
        </div>
      </main>
    );
  }

  const days = itinerary.days;
  const currentDay = days[activeIndex] || days[0];

  // Helper: format a number as Indian rupees
  const rupees = (amount) => "₹" + Number(amount).toLocaleString("en-IN");

  // Helper: total cost (per person) of one day
  const dayCost = (day) =>
    (day.places || []).reduce((sum, place) => sum + (Number(place[4]) || 0), 0);

  const travellers = Number(trip.travelers) || 1;
  const budget = Number(trip.budget);
  const perPersonBudget = Math.round(budget / travellers);
  const perPersonPerDay = Math.round(perPersonBudget / days.length);

  const tripCostPerPerson = days.reduce((sum, day) => sum + dayCost(day), 0);
  const tripCostAllTravellers = tripCostPerPerson * travellers;
  const withinBudget = tripCostAllTravellers <= budget;

  return (
    <main className="itinerary-page">
      <div className="itinerary-container">

        <div className="itinerary-header">
          <p className="tagline">YOUR TRAVEL PLAN</p>
          <h1>{itinerary.title} ✨</h1>
          <p>Your {days.length}-day travel itinerary.</p>
        </div>

        <div className="trip-summary">
          <div>📍 <strong>Destination:</strong> {trip.destination}</div>
          <div>🗓️ <strong>Duration:</strong> {days.length} Days</div>
          <div>👥 <strong>Travellers:</strong> {trip.travelers} People</div>
          <div>💰 <strong>Budget:</strong> {rupees(budget)}</div>
          <div>🧑 <strong>Budget per Person:</strong> {rupees(perPersonBudget)}</div>
          <div>📆 <strong>Per Person / Day:</strong> {rupees(perPersonPerDay)}</div>
        </div>

        <div
          style={{
            background: withinBudget ? "#e8f7ee" : "#fdecea",
            border: withinBudget ? "1px solid #7bd09a" : "1px solid #f1a39b",
            borderRadius: "12px",
            padding: "18px 22px",
            marginBottom: "25px",
            lineHeight: "1.8",
          }}
        >
          <strong>Estimated trip cost</strong>
          <div>Per person: <strong>{rupees(tripCostPerPerson)}</strong></div>
          <div>
            All {travellers} traveller{travellers > 1 ? "s" : ""}:{" "}
            <strong>{rupees(tripCostAllTravellers)}</strong>
          </div>
          <div>
            {withinBudget
              ? `✅ Within your budget (${rupees(budget - tripCostAllTravellers)} left)`
              : `⚠️ Over your budget by ${rupees(tripCostAllTravellers - budget)}`}
          </div>
          <div style={{ fontSize: "13px", color: "#667085" }}>
            These are AI estimates, not live prices. Please check before booking.
          </div>
        </div>

        <div className="day-buttons">
          {days.map((day, index) => (
            <button
              key={index}
              className={activeIndex === index ? "active-day" : ""}
              onClick={() => setActiveIndex(index)}
            >
              Day {index + 1}
            </button>
          ))}
        </div>

        <section className="day-details">
          <h2>Day {activeIndex + 1}: {currentDay.title}</h2>

          {currentDay.places.map((place, index) => (
            <div className="place-card" key={index}>
              <div className="place-icon">{place[3]}</div>
              <div style={{ flex: 1 }}>
                <p className="place-time">{place[0]}</p>
                <h3>{place[1]}</h3>
                <h3>{place[1]}</h3>

<a
  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    place[1] + " " + trip.destination
  )}`}
  target="_blank"
  rel="noopener noreferrer"
  className="location-link"
>
  📍 View Location on Google Maps
</a>
                <p>{place[2]}</p>
              </div>
              <div style={{ textAlign: "right", minWidth: "90px" }}>
                <strong style={{ color: "#17243a" }}>
                  {Number(place[4]) > 0 ? rupees(place[4]) : "Free"}
                </strong>
                <div style={{ fontSize: "12px", color: "#667085" }}>per person</div>
              </div>
            </div>
          ))}

          <div
            style={{
              marginTop: "20px",
              textAlign: "right",
              fontWeight: "bold",
              color: "#1677e8",
            }}
          >
            Day {activeIndex + 1} total: {rupees(dayCost(currentDay))} per person
          </div>
        </section>

        <button
          className="back-button"
          onClick={() => (window.location.href = "/plan")}
        >
          ← Plan Another Trip
        </button>

      </div>
    </main>
  );
}
