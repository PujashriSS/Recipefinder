import { useState } from "react";
import "./App.css";

export default function App() {
  const [input, setInput] = useState("");
  const [recipes, setRecipes] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [showVideo, setShowVideo] = useState(false);

  const searchRecipes = async () => {
    const query = input.trim();
    if (!query) return;
    setLoading(true);
    setSearched(true);
    try {
      const res = await fetch(
        `https://www.themealdb.com/api/json/v1/1/search.php?s=${query}`
      );
      const data = await res.json();
      setRecipes(data.meals || []);
    } catch (err) {
      setRecipes([]);
    }
    setLoading(false);
  };

  const goHome = () => {
    setInput("");
    setRecipes([]);
    setSelected(null);
    setLoading(false);
    setSearched(false);
    setShowVideo(false);
  };

  const openModal = (meal) => {
    setSelected(meal);
    setShowVideo(false);
  };

  const closeModal = () => {
    setSelected(null);
    setShowVideo(false);
  };

  const getYoutubeId = (url) => {
    if (!url) return null;
    const match = url.match(/(?:v=|youtu\.be\/)([^&]+)/);
    return match ? match[1] : null;
  };

  const getIngredients = (meal) => {
    const ingredients = [];
    for (let i = 1; i <= 20; i++) {
      const ing = meal[`strIngredient${i}`];
      const measure = meal[`strMeasure${i}`];
      if (ing && ing.trim()) {
        ingredients.push(`${measure ? measure.trim() : ""} ${ing.trim()}`.trim());
      }
    }
    return ingredients;
  };

  return (
    <div className="app">

      {/* WELCOME PAGE */}
      {!searched && (
        <div className="welcome">
          <div className="hero">
            <h1>🍽️ Recipe Finder</h1>
            <p>Discover delicious meals from what you have at home</p>
          </div>

          <div className="food-row">
            <img src="https://images.unsplash.com/photo-1600891964092-4316c288032e?w=200" alt="food" />
            <img src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200" alt="food" />
            <img src="https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=200" alt="food" />
          </div>

          <div className="quotes">
            <p>"Turn ingredients into delicious moments ❤️"</p>
            <p>"Happiness is homemade 🍲"</p>
          </div>

          <div className="stickers">🍳 🍕 🥗 🍜 🍰 🥘 🍣</div>
          <p className="tagline">Cook simple. Eat well. Live happy.</p>
        </div>
      )}

      {/* SEARCH AREA */}
      <div className="search-area">
        <div className="search">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Try chicken, egg, pasta, rice..."
            onKeyDown={(e) => e.key === "Enter" && searchRecipes()}
          />
          <button onClick={searchRecipes}>🔍 Search</button>
          {searched && (
            <button className="home-btn" onClick={goHome}>🏠 Home</button>
          )}
        </div>
      </div>

      {/* LOADING */}
      {loading && (
        <div className="loading">
          <div className="spinner"></div>
          <p>Searching recipes...</p>
        </div>
      )}

      {/* NO RESULTS */}
      {searched && !loading && recipes.length === 0 && (
        <div className="no-result">
          <p style={{ fontSize: "2.5rem" }}>😕</p>
          <p>No recipes found. Try a different ingredient!</p>
        </div>
      )}

      {/* RESULT COUNT */}
      {searched && !loading && recipes.length > 0 && (
        <p className="result-count">Found {recipes.length} recipe{recipes.length > 1 ? "s" : ""} 🎉</p>
      )}

      {/* RECIPES GRID */}
      <div className="grid">
        {recipes.map((meal) => (
          <div className="card" key={meal.idMeal}>
            <img src={meal.strMealThumb} alt={meal.strMeal} />
            <div className="card-body">
              <h3>{meal.strMeal}</h3>
              <div className="card-tags">
                {meal.strCategory && <span className="tag">{meal.strCategory}</span>}
                {meal.strArea && <span className="tag">{meal.strArea}</span>}
              </div>
              <button onClick={() => openModal(meal)}>🍳 Cook Me</button>
            </div>
          </div>
        ))}
      </div>

      {/* MODAL */}
      {selected && (
        <div className="modal" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>

            <button className="close-btn" onClick={closeModal}>✕</button>

            <h2>{selected.strMeal}</h2>

            {/* VIDEO PLAYER or IMAGE */}
            {showVideo && getYoutubeId(selected.strYoutube) ? (
              <div className="video-wrapper">
                <iframe
                  width="100%"
                  height="220"
                  src={`https://www.youtube.com/embed/${getYoutubeId(selected.strYoutube)}?autoplay=1`}
                  title="Recipe Video"
                  frameBorder="0"
                  allow="autoplay; encrypted-media"
                  allowFullScreen
                ></iframe>
                <button className="back-video-btn" onClick={() => setShowVideo(false)}>
                  ← Back to Recipe
                </button>
              </div>
            ) : (
              <>
                <img
                  src={selected.strMealThumb}
                  alt={selected.strMeal}
                  className="modal-img"
                />

                {/* YOUTUBE BUTTON */}
                {selected.strYoutube && (
                  <button className="yt-btn" onClick={() => setShowVideo(true)}>
                    ▶ Watch Video Tutorial
                  </button>
                )}
              </>
            )}

            <div className="modal-tags">
              {selected.strCategory && <span className="tag">{selected.strCategory}</span>}
              {selected.strArea && <span className="tag">{selected.strArea}</span>}
            </div>

            {!showVideo && (
              <>
                <div className="section">
                  <h3>⏱ Cooking Time</h3>
                  <p>Approx. 25 - 45 minutes</p>
                </div>

                <div className="section">
                  <h3>🛒 Ingredients</h3>
                  <ul className="ingredient-list">
                    {getIngredients(selected).map((ing, i) => (
                      <li key={i}>{ing}</li>
                    ))}
                  </ul>
                </div>

                <div className="section">
                  <h3>📋 Instructions</h3>
                  <div className="instructions">
                    {selected.strInstructions
                      .split("\n")
                      .filter((line) => line.trim())
                      .map((line, i) => (
                        <p key={i}>{line}</p>
                      ))}
                  </div>
                </div>

                <div className="thank-msg">
                  💖 Thanks for choosing Recipe Finder 💖 <br />
                  🍽️ Happy Cooking! 🍽️ <br />
                  😋 Enjoy your delicious meal! 😋
                </div>
              </>
            )}

            <button className="close-bottom-btn" onClick={closeModal}>Close</button>

          </div>
        </div>
      )}

    </div>
  );
}