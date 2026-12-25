
export default function Home() {
  return (
    <main>
      <nav className="navbar">
        <h2 className="logo">
          Travel<span>AI</span>
        </h2>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#about">About</a>
        </div>

        <a href="/plan" className="nav-button">
          Get Started
        </a>
      </nav>

      <section className="hero" id="home">
        <div className="hero-content">
          <p className="tagline">
            YOUR PERSONAL AI TRAVEL ASSISTANT
          </p>

          <h1>
            Explore the world.
            <br />
            <span>We'll plan it.</span>
          </h1>

          <p className="description">
            Discover amazing destinations and create
            your perfect trip with the power of AI.
          </p>

          <a href="/plan" className="main-button">
            Start Planning →
          </a>
        </div>
      </section>

      <section className="features" id="features">
        <h2>Why Travel with TravelAI?</h2>

        <div className="feature-grid">
          <div className="feature-card">
            <h3>✈️ Smart Trip Planning</h3>
            <p>
              Generate personalized travel itineraries.
            </p>
          </div>

          <div className="feature-card">
            <h3>💰 Budget Friendly</h3>
            <p>
              Plan your journey within your budget.
            </p>
          </div>

          <div className="feature-card">
            <h3>📍 Explore Places</h3>
            <p>
              Discover popular attractions and restaurants.
            </p>
          </div>
        </div>
      </section>

      <footer id="about">
        <p>
          © 2026 TravelAI. Plan smarter, travel better.
        </p>
      </footer>
    </main>
  );
}
