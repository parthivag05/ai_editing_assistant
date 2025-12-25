import { useState, useEffect } from "react";
import { API } from "./api";

export default function App() {
  const [file, setFile] = useState(null);
  const [prompt, setPrompt] = useState("");
  const [logs, setLogs] = useState("[AI] System ready.");
  const [videoUrl, setVideoUrl] = useState("");

  useEffect(() => {
    const ws = new WebSocket("ws://127.0.0.1:8000/ws");
    ws.onmessage = (e) => setLogs((p) => p + "\n" + e.data);
    return () => ws.close();
  }, []);

  const startEditing = async () => {
    if (!file) return alert("Upload video first");

    const form = new FormData();
    form.append("video", file);
    form.append("prompt", prompt);

    const res = await API.post("/process", form);
    setVideoUrl(res.data.video);
  };

  return (
    <>
      {/* NAVBAR */}
      <nav className="navbar">
        <div className="logo">VisionCut AI</div>
        <div className="nav-links">
          <a>Features</a>
          <a>How it works</a>
          <a>Login</a>
          <button className="launch-btn">Launch Editor</button>
        </div>
      </nav>

      {/* FEATURES */}
      <section className="features">
        <h2>Powerful AI Features</h2>
        <div className="cards">
          <div className="card">
            <h4>Emotion-Aware Editing</h4>
            <p>Detects tone & energy to keep best moments.</p>
          </div>
          <div className="card">
            <h4>AI Creative Brain</h4>
            <p>Decides pacing & cuts like a director.</p>
          </div>
          <div className="card">
            <h4>Auto Story Structuring</h4>
            <p>Builds engaging narratives automatically.</p>
          </div>
          <div className="card">
            <h4>Multi-Platform Output</h4>
            <p>YouTube, Instagram, TikTok — one click.</p>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="how">
        <h2>How VisionCut AI Works</h2>
        <div className="steps">
          <span>📝 Write Prompt</span>
          <span>📤 Upload Video</span>
          <span>🧠 AI Understands</span>
          <span>✂ Auto Edit</span>
          <span>⬇ Export</span>
        </div>
      </section>

      {/* STUDIO */}
      <section className="studio">
        <h2>VisionCut AI Studio</h2>

        <div className="upload-box">
          <input
            type="file"
            onChange={(e) => setFile(e.target.files[0])}
          />
        </div>

        <div className="prompt-row">
          <input
            placeholder="Create a fast-paced happy 10s Instagram reel..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
          <button onClick={startEditing}>Start Editing</button>
        </div>

        <div className="ai-box">
          <pre>{logs}</pre>
        </div>

        <h3 className="output-title">Final Output</h3>

        <div className="video-box">
          {videoUrl ? (
            <video src={videoUrl} controls />
          ) : (
            <div className="video-placeholder">0:00</div>
          )}
        </div>

        {videoUrl && (
          <a href={videoUrl} download>
            <button className="download-btn">Download Video</button>
          </a>
        )}
      </section>

      <footer>© 2025 VisionCut AI. Built for creators.</footer>
    </>
  );
}
