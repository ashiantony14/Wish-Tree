import { useState, useRef } from "react";
import "./element.css";
import img1 from "./assets/christmastree.jpeg";
import vid from "./assets/christmas.mp4";

export default function Element() {
  const videoRef = useRef(null);
  const [isMuted, setIsMuted] = useState(true);

  const toggleSound = () => {
    const v = videoRef.current;
    v.muted = !v.muted;
    setIsMuted(v.muted);
    if (!v.muted) v.play(); // make sure it's playing after unmuting
  };

  return (
    <main className="el-page" id="element">
      <header className="el-head">
        <p className="el-crumb">Elements</p>
        <h1 className="el-title">
          Keep the focus in
          <br />
          these elements.
        </h1>
      </header>

      <section className="el-grid">
        <article className="el-card">
          <img className="el-media" src={img1} alt="Element 1" />
        </article>

        <article className="el-card" style={{ position: "relative" }}>
            <video
              ref={videoRef}
              className="el-media"
              src={vid}
              autoPlay
              loop
              muted
              playsInline
            />
            <button
              className="el-sound"
              onClick={toggleSound}
              aria-label={isMuted ? "Unmute video" : "Mute video"}
            >
              {isMuted ? "🔇" : "🔊"}
            </button>
        </article>
      </section>
    </main>
  );
}