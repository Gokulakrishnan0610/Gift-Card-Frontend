import React, { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import GiftCardEditor from "./GiftCardEditor";
import PaymentPage from "./PaymentPage";
import AuthModal from "./AuthModal";
import "./App.css";
import Giftimg from "./image/Giftimg.jpg";

const App = () => {
  const [showAuth, setShowAuth] = useState(false);
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("userInfo")) || null);

  // ✅ Logout handler
  const handleLogout = () => {
    localStorage.removeItem("userInfo");
    setUser(null);
  };

  return (
    <BrowserRouter>
      <div className="app">
        <header className="header">
          <div className="logo">Giftly</div>
          <nav className="nav">
            <a href="#editor">Gift Cards</a> {/* ✅ New link */}
            <a href="#how">How It Works</a>
            <a href="#contact">Contact</a>

            {/* Conditional Login / Logout buttons */}
            {!user ? (
              <button className="signin-btn" onClick={() => setShowAuth(true)}>
                Log In / Sign Up
              </button>
            ) : (
              <div className="user-section">
                <span className="welcome-text">{user.name}</span>
                <button className="logout-btn" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            )}
          </nav>
        </header>

        <section className="hero">
          <div className="hero-text">
            <h1>Give the Perfect Gift</h1>
            <p>Create personalized gift cards for your loved ones in just a few clicks.</p>
          </div>
          <div className="hero-img">
            <img width={400} height={300} src={Giftimg} alt="Gift Card Hero" />
          </div>
        </section>

        <Routes>
          <Route
            path="/"
            element={
              <section id="editor" className="editor-section">
                <h2>Create Your Gift Card</h2>
                {user ? (
                  <GiftCardEditor loggedInUser={user} />
                ) : (
                  <p>Please sign in to create a gift card.</p>
                )}
              </section>
            }
          />
          <Route path="/payment" element={<PaymentPage user={user} />} />
        </Routes>

        {/* How It Works Section */}
        <section id="how" className="how-section">
          <h2>How It Works</h2>
          <div className="steps">
            <div className="step">
              <span>1</span>
              <p>Upload an image or choose a template.</p>
            </div>
            <div className="step">
              <span>2</span>
              <p>Add a personalized message or text.</p>
            </div>
            <div className="step">
              <span>3</span>
              <p>Choose an amount or add a custom value.</p>
            </div>
            <div className="step">
              <span>4</span>
              <p>Complete the form for the sender and recipient.</p>
            </div>
            <div className="step">
              <span>5</span>
              <p>Save and send it to your loved ones instantly.</p>
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section id="testimonials" className="testimonials-section">
          <h2>What Our Users Say</h2>
          <div className="div-testimonials">
            <div className="testimonial">
              <p>"Creating gift cards has never been this easy and fun!"</p>
              <span>- Sarah W.</span>
            </div>
            <div className="testimonial">
              <p>"I love the customization options, my friends were thrilled!"</p>
              <span>- John D.</span>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer id="contact" className="footer">
          <p>© 2025 Giftly. All rights reserved.</p>
          <div className="socials">
            <a href="#">Facebook</a>
            <a href="#">Instagram</a>
            <a href="#">Twitter</a>
          </div>
        </footer>
      </div>

      {/* Auth Modal */}
      <AuthModal show={showAuth} onClose={() => setShowAuth(false)} onLogin={setUser} />
    </BrowserRouter>
  );
};

export default App;
