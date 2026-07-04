import React, { useState, useEffect } from "react";
import "./App.css";

const API_BASE_URL = "http://127.0.0.1:5000";

function App() {
  const [user, setUser] = useState(null);
  const [usernameInput, setUsernameInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [authMode, setAuthMode] = useState("login"); // 'login' | 'register'
  const [authError, setAuthError] = useState("");
  const [authSuccess, setAuthSuccess] = useState("");

  const [emailText, setEmailText] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [predictionResult, setPredictionResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [predictError, setPredictError] = useState("");

  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  // Load user from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem("spam_detector_user");
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      fetchHistory(parsedUser.token);
    }
  }, []);

  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError("");
    setAuthSuccess("");
    if (!usernameInput || !passwordInput) {
      setAuthError("All fields are required.");
      return;
    }

    try {
      const endpoint = authMode === "login" ? "/login" : "/register";
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: usernameInput, password: passwordInput }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Authentication failed");
      }

      if (authMode === "login") {
        const loggedUser = { username: data.username, token: data.token };
        setUser(loggedUser);
        localStorage.setItem("spam_detector_user", JSON.stringify(loggedUser));
        setUsernameInput("");
        setPasswordInput("");
        fetchHistory(loggedUser.token);
      } else {
        setAuthSuccess("Registration successful! You can now log in.");
        setAuthMode("login");
        setPasswordInput("");
      }
    } catch (err) {
      setAuthError(err.message);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setHistory([]);
    setShowHistory(false);
    localStorage.removeItem("spam_detector_user");
  };

  const fetchHistory = async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/history`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (response.ok) {
        setHistory(data.history || []);
      }
    } catch (err) {
      console.error("Error fetching history:", err);
    }
  };

  const handlePredict = async (e) => {
    e.preventDefault();
    setPredictError("");
    setPredictionResult(null);

    if (!emailText.trim() && !selectedFile) {
      setPredictError("Please enter email text or upload an .eml file.");
      return;
    }

    setIsLoading(true);

    try {
      let response;
      const headers = user ? { Authorization: `Bearer ${user.token}` } : {};

      if (selectedFile) {
        const formData = new FormData();
        formData.append("file", selectedFile);
        response = await fetch(`${API_BASE_URL}/predict`, {
          method: "POST",
          headers: headers,
          body: formData,
        });
      } else {
        response = await fetch(`${API_BASE_URL}/predict`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...headers,
          },
          body: JSON.stringify({ message: emailText }),
        });
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Prediction failed");
      }

      setPredictionResult(data);
      if (user) {
        fetchHistory(user.token);
      }
    } catch (err) {
      setPredictError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Drag and drop handlers
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.name.endsWith(".eml")) {
        setSelectedFile(file);
        setEmailText(""); // clear text when file is dropped
      } else {
        setPredictError("Only .eml files are supported.");
      }
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.name.endsWith(".eml")) {
        setSelectedFile(file);
        setEmailText("");
      } else {
        setPredictError("Only .eml files are supported.");
      }
    }
  };

  return (
    <div className="app-container">
      {/* Background decorations for depth */}
      <div className="glow-sphere sphere-1"></div>
      <div className="glow-sphere sphere-2"></div>

      <header className="glass-header">
        <div className="logo">
          <span className="logo-icon">🛡️</span>
          <h1>SpamGuard AI</h1>
        </div>
        <div className="user-controls">
          {user ? (
            <div className="user-info">
              <span className="username">👤 {user.username}</span>
              <button className="btn-secondary" onClick={() => setShowHistory(!showHistory)}>
                {showHistory ? "🔍 Detector" : "⏱️ History"}
              </button>
              <button className="btn-danger" onClick={handleLogout}>Logout</button>
            </div>
          ) : (
            <span className="guest-badge">Guest Mode</span>
          )}
        </div>
      </header>

      <main className="main-content">
        {!user && !predictionResult && (
          <div className="auth-prompt-card glass-panel">
            <h3>Unlock History & Login</h3>
            <p>Log in to save your prediction logs and track historical spam reports.</p>
            <div className="auth-toggle-buttons">
              <button 
                className={`tab-btn ${authMode === "login" ? "active" : ""}`}
                onClick={() => { setAuthMode("login"); setAuthError(""); setAuthSuccess(""); }}
              >
                Sign In
              </button>
              <button 
                className={`tab-btn ${authMode === "register" ? "active" : ""}`}
                onClick={() => { setAuthMode("register"); setAuthError(""); setAuthSuccess(""); }}
              >
                Sign Up
              </button>
            </div>

            <form onSubmit={handleAuth} className="auth-form">
              {authError && <div className="error-message">{authError}</div>}
              {authSuccess && <div className="success-message">{authSuccess}</div>}
              <div className="input-group">
                <input
                  type="text"
                  placeholder="Username"
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                />
              </div>
              <div className="input-group">
                <input
                  type="password"
                  placeholder="Password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                />
              </div>
              <button type="submit" className="btn-primary">
                {authMode === "login" ? "Log In" : "Register"}
              </button>
            </form>
          </div>
        )}

        {showHistory && user ? (
          <div className="history-section glass-panel">
            <div className="section-header">
              <h2>⏱️ Prediction History</h2>
              <button className="btn-secondary btn-sm" onClick={() => fetchHistory(user.token)}>🔄 Refresh</button>
            </div>
            {history.length === 0 ? (
              <p className="no-history">No predictions found yet. Start analyzing emails!</p>
            ) : (
              <div className="history-table-container">
                <table className="history-table">
                  <thead>
                    <tr>
                      <th>Time</th>
                      <th>Snippet</th>
                      <th>Prediction</th>
                      <th>Probability</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((item) => (
                      <tr key={item.id}>
                        <td>{new Date(item.timestamp).toLocaleString()}</td>
                        <td className="snippet-cell" title={item.email_text}>
                          {item.email_text.length > 60 ? item.email_text.substring(0, 60) + "..." : item.email_text}
                        </td>
                        <td>
                          <span className={`badge ${item.prediction === "Spam" ? "badge-spam" : "badge-ham"}`}>
                            {item.prediction}
                          </span>
                        </td>
                        <td className="prob-cell">{(item.spam_probability * 100).toFixed(1)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          <div className="detector-section">
            <div className="detector-grid">
              {/* Input Form Box */}
              <div className="detector-card glass-panel">
                <h2>📧 Analyze Email</h2>
                <form onSubmit={handlePredict}>
                  {predictError && <div className="error-message">{predictError}</div>}
                  
                  {/* File Upload Selector */}
                  <div className="input-toggle-container">
                    <label className="toggle-label">
                      Choose input type:
                    </label>
                    <div className="toggle-buttons">
                      <button
                        type="button"
                        className={`toggle-btn ${!selectedFile ? "active" : ""}`}
                        onClick={() => setSelectedFile(null)}
                      >
                        Text Input
                      </button>
                      <button
                        type="button"
                        className={`toggle-btn ${selectedFile ? "active" : ""}`}
                        onClick={() => document.getElementById("eml-file").click()}
                      >
                        Upload .eml
                      </button>
                    </div>
                  </div>

                  {selectedFile ? (
                    <div className="file-info-box">
                      <div className="file-icon">📁</div>
                      <div className="file-details">
                        <span className="file-name">{selectedFile.name}</span>
                        <span className="file-size">{(selectedFile.size / 1024).toFixed(2)} KB</span>
                      </div>
                      <button
                        type="button"
                        className="btn-remove-file"
                        onClick={() => setSelectedFile(null)}
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <div 
                      className={`drag-area ${dragActive ? "drag-active" : ""}`}
                      onDragEnter={handleDrag}
                      onDragOver={handleDrag}
                      onDragLeave={handleDrag}
                      onDrop={handleDrop}
                    >
                      <textarea
                        placeholder="Paste your raw email text here, or drag and drop an .eml file..."
                        value={emailText}
                        onChange={(e) => setEmailText(e.target.value)}
                        className="email-textarea"
                      />
                      <div className="drag-hint">
                        <span>💡 Drag & Drop `.eml` file here</span>
                      </div>
                    </div>
                  )}

                  <input
                    type="file"
                    id="eml-file"
                    accept=".eml"
                    style={{ display: "none" }}
                    onChange={handleFileChange}
                  />

                  <button
                    type="submit"
                    className="btn-primary btn-large btn-predict"
                    disabled={isLoading}
                  >
                    {isLoading ? "Analyzing..." : "🔒 Run Security Check"}
                  </button>
                </form>
              </div>

              {/* Prediction Result Display */}
              <div className="result-card glass-panel">
                <h2>🔍 Analysis Result</h2>
                {predictionResult ? (
                  <div className="result-details animate-fade-in">
                    <div className="verdict-container">
                      <div className={`status-badge-large ${predictionResult.prediction === "Spam" ? "spam" : "ham"}`}>
                        {predictionResult.prediction === "Spam" ? "🚨 SPAM DETECTED" : "✅ CLEAN EMAIL"}
                      </div>
                    </div>

                    <div className="score-container">
                      <span className="score-label">Spam Confidence Score</span>
                      <div className="gauge-bar-wrapper">
                        <div 
                          className={`gauge-bar-fill ${predictionResult.prediction === "Spam" ? "spam-fill" : "ham-fill"}`}
                          style={{ width: `${predictionResult.spam_probability * 100}%` }}
                        ></div>
                      </div>
                      <span className="score-value">{(predictionResult.spam_probability * 100).toFixed(2)}%</span>
                    </div>

                    {predictionResult.extracted_text && (
                      <div className="extracted-text-preview">
                        <h4>Extracted Content Preview:</h4>
                        <pre>{predictionResult.extracted_text}</pre>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="result-placeholder">
                    <div className="placeholder-icon">🛡️</div>
                    <p>Enter email content or upload an `.eml` file and click Run Security Check to see detailed threat insights.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
