import React from 'react'
import { Link } from 'react-router-dom';
import Navbar from '../components/navbar';
import '../App.css';

export default function LandingPage() {
  return (
    <div className="landingPageContainer">
      <Navbar />

      <div className="landingMainContainer">
        <div>
          <h1>
            <span style={{ color: "#3478f6" }}>Connect</span> with your loved
            ones
          </h1>
          <p>Share moments and stay connected with your loved ones.</p>
          <div role="button">
            {localStorage.getItem("token") ? (
              <Link to="/home">Start Meeting</Link>
            ) : (
              <Link to="/auth">Get Started</Link>
            )}
          </div>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "12px",
              marginBottom: "30px",
            }}
          >
            {[
              { text: "Connect", color: "#aa2278", bg: "#e58ac486" },
              { text: "Communicate", color: "#E87545", bg: "#fff0e9da" },
              { text: "Share Moments", color: "#269B75", bg: "#e7f7f0cc" },
            ].map((item) => (
              <span
                key={item.text}
                style={{
                  marginTop: "1rem",
                  padding: "9px 18px",
                  borderRadius: "10px",
                  backgroundColor: item.bg,
                  color: item.color,
                  fontSize: "13px",
                  fontWeight: 700,
                  letterSpacing: "0.3px",
                  border: `1px solid ${item.color}25`,
                }}
              >
                {item.text}
              </span>
            ))}
          </div>
        </div>
        <div>
          <img src="/mobile-img.png" alt="Landing" />
        </div>
      </div>
    </div>
  );
}
