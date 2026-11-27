import React, { useId } from 'react';
import './WelcomePage.css';

interface WelcomePageProps {
  onEnter: () => void;
}

const WelcomePage: React.FC<WelcomePageProps> = ({ onEnter }) => {
  const graphicId = useId().replace(/:/g, '');

  return (
    <main className="loading-screen" aria-label="BOTCRAFT AI welcome page">
      <div className="loading-screen__ambient" aria-hidden="true" />
      <div className="loading-screen__content">
        <header className="loading-header">
          <div className="loading-brand">
            <div className="loading-brand__mark" aria-hidden="true">
              <svg viewBox="0 0 36 36" fill="none">
                <path d="M18 3.5 31 11v14L18 32.5 5 25V11L18 3.5Z" />
                <path d="m18 10 7 4v8l-7 4-7-4v-8l7-4Z" />
                <circle cx="18" cy="18" r="2" />
              </svg>
            </div>
            <div>
              <div className="loading-brand__name">BOTCRAFT <span>AI</span></div>
              <div className="loading-brand__tag">ROBOTICS ENGINEERING SYSTEM</div>
            </div>
          </div>
          <div className="loading-header__edition">
            <span className="loading-header__signal" />
            ADVANCED ROBOTICS ENGINEERING PLATFORM
          </div>
        </header>

        <section className="loading-stage">
          <div className="loading-copy">
            <div className="loading-eyebrow">
              <span className="loading-eyebrow__rule" />
              THE MATHEMATICAL BRAIN OF ROBOTICS
            </div>
            <h1 className="loading-title">
              Imagine it.
              <span> Engineer it.</span>
            </h1>
            <p className="loading-description">
              Advanced Robotics Engineering Platform
            </p>
            <p className="loading-tagline">Imagine It. Engineer It. Build It.</p>

            <button className="welcome-go welcome-go--hero" type="button" onClick={onEnter}>
              <span>LET'S GO</span>
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M4.5 12h14m-5.5-5.5L18.5 12 13 17.5" />
              </svg>
            </button>

            <div className="loading-disciplines" aria-label="Mathematical disciplines">
              {[
                ['Linear algebra', 'A x = b'],
                ['Matrix transforms', 'T = [R  p; 0  1]'],
                ['Calculus', '∂f / ∂q'],
                ['Differential equations', 'ẋ = f(x, u)'],
                ['Vector calculus', '∇ · F  /  ∇ × F'],
                ['Eigenanalysis', 'A v = λ v'],
                ['Forward & inverse kinematics', 'T₀ⁿ(q)  /  f⁻¹(x)'],
                ['Jacobian matrices', 'J(q) = ∂f / ∂q'],
                ['Dynamics & optimization', 'M(q)q̈ + g(q) = τ'],
                ['Neural networks', 'σ(Wx + b)'],
              ].map((discipline, index) => (
                <div className="loading-discipline" key={discipline[0]}>
                  <div className="loading-discipline__label">
                    <span>{String(index + 1).padStart(2, '0')}</span>
                    {discipline[0]}
                  </div>
                  <small>{discipline[1]}</small>
                </div>
              ))}
            </div>
          </div>

          <div className="loading-visual" aria-hidden="true">
            <div className="loading-equation loading-equation--one">
              <span>LINEAR SYSTEM</span>
              <strong>A x = b</strong>
            </div>
            <div className="loading-equation loading-equation--two">
              <span>RIGID TRANSFORM</span>
              <strong>T ∈ SE(3)</strong>
            </div>
            <div className="loading-equation loading-equation--three">
              <span>JACOBIAN MAP</span>
              <strong>J(q) Δq ≈ Δx</strong>
            </div>
            <div className="loading-equation loading-equation--four">
              <span>VECTOR FIELD</span>
              <strong>∇ × F</strong>
            </div>

            <svg className="loading-orbit" viewBox="0 0 760 560" fill="none">
              <defs>
                <radialGradient id={`${graphicId}-core`}>
                  <stop stopColor="#4BE7FF" stopOpacity=".22" />
                  <stop offset=".58" stopColor="#3674FF" stopOpacity=".08" />
                  <stop offset="1" stopColor="#030712" stopOpacity="0" />
                </radialGradient>
                <linearGradient id={`${graphicId}-edge`} x1="250" y1="170" x2="515" y2="420" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#70F3FF" />
                  <stop offset=".5" stopColor="#5598FF" />
                  <stop offset="1" stopColor="#A98AFF" />
                </linearGradient>
                <pattern id={`${graphicId}-grid`} width="28" height="28" patternUnits="userSpaceOnUse">
                  <path d="M28 0H0V28" stroke="#52BFEA" strokeOpacity=".13" strokeWidth=".7" />
                </pattern>
                <filter id={`${graphicId}-glow`} x="-100%" y="-100%" width="300%" height="300%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              <circle cx="380" cy="282" r="215" fill={`url(#${graphicId}-core)`} />
              <circle cx="380" cy="282" r="202" stroke="#54DFFF" strokeOpacity=".13" />
              <circle cx="380" cy="282" r="166" stroke="#54DFFF" strokeOpacity=".1" strokeDasharray="2 8" />
              <ellipse cx="380" cy="282" rx="211" ry="76" stroke="#688AFF" strokeOpacity=".3" transform="rotate(-27 380 282)" />
              <ellipse cx="380" cy="282" rx="211" ry="76" stroke="#39DDF3" strokeOpacity=".22" transform="rotate(58 380 282)" />

              <g className="loading-orbit__plane">
                <path d="M170 300 380 178 590 300 380 422 170 300Z" fill={`url(#${graphicId}-grid)`} stroke="#4FC8F1" strokeOpacity=".22" />
                <path d="m170 300 210 122 210-122M205 280l210 122M240 259l210 122M275 239l210 122M310 219l210 122M345 198l210 122" stroke="#4FC8F1" strokeOpacity=".13" strokeWidth=".8" />
                <path d="m240 341 210-122M310 382l210-122M380 422V178M450 382 240 259M520 341 310 219" stroke="#4FC8F1" strokeOpacity=".13" strokeWidth=".8" />
              </g>

              <path d="M166 282h428M380 88v388" stroke="#73DDF8" strokeOpacity=".28" strokeDasharray="3 7" />
              <path d="M380 282 525 197" stroke="#54E8F8" strokeOpacity=".9" strokeWidth="1.5" />
              <path d="m518 194 10 1-5 9" stroke="#54E8F8" strokeWidth="1.5" />
              <path d="M380 282 293 157" stroke="#9D84FF" strokeOpacity=".9" strokeWidth="1.5" />
              <path d="m291 166-2-11 10 5" stroke="#9D84FF" strokeWidth="1.5" />
              <path d="M380 282v132" stroke="#55A8FF" strokeOpacity=".9" strokeWidth="1.5" />
              <path d="m376 406 4 9 4-9" stroke="#55A8FF" strokeWidth="1.5" />

              <g className="loading-orbit__cage" filter={`url(#${graphicId}-glow)`}>
                <path d="m380 161 104 60v120l-104 60-104-60V221l104-60Z" stroke={`url(#${graphicId}-edge)`} strokeOpacity=".78" strokeWidth="1.3" />
                <path d="m380 221 52 30v60l-52 30-52-30v-60l52-30Z" stroke="#82E9FF" strokeOpacity=".72" />
                <path d="m276 221 104 60 104-60M276 341l104-60 104 60M380 161v120m0 0v120" stroke="#6ECFF7" strokeOpacity=".5" />
                <path d="m328 251 104 60m-104 0 104-60" stroke="#B6A1FF" strokeOpacity=".38" strokeDasharray="3 5" />
              </g>

              <g className="loading-orbit__nodes" filter={`url(#${graphicId}-glow)`}>
                <circle cx="380" cy="161" r="3" fill="#9AF7FF" />
                <circle cx="484" cy="221" r="3" fill="#9AF7FF" />
                <circle cx="484" cy="341" r="3" fill="#A99AFF" />
                <circle cx="276" cy="341" r="3" fill="#5FAEFF" />
                <circle cx="276" cy="221" r="3" fill="#9AF7FF" />
                <circle cx="380" cy="281" r="4" fill="#E4FCFF" />
              </g>

              <g className="loading-orbit__labels" fill="#94C9E9" fontFamily="var(--font-mono)" fontSize="10">
                <text x="535" y="194">x₁</text>
                <text x="284" y="148">x₂</text>
                <text x="390" y="429">x₃</text>
                <text x="393" y="272" fill="#D9F9FF">q(t)</text>
              </g>

              <circle className="loading-orbit__particle loading-orbit__particle--a" cx="197" cy="191" r="2" fill="#61E7FF" />
              <circle className="loading-orbit__particle loading-orbit__particle--b" cx="552" cy="360" r="2.5" fill="#A58BFF" />
              <circle className="loading-orbit__particle loading-orbit__particle--c" cx="475" cy="121" r="1.5" fill="#61E7FF" />
              <circle className="loading-orbit__particle loading-orbit__particle--d" cx="240" cy="407" r="1.5" fill="#A58BFF" />
            </svg>

            <div className="loading-visual__caption">
              <span>SPATIAL STATE</span>
              <span>q ∈ ℝⁿ&nbsp;&nbsp; | &nbsp;&nbsp;T ∈ SE(3)</span>
            </div>
          </div>
        </section>

        <section className="welcome-section welcome-about" id="about">
          <div className="welcome-section__heading">
            <span className="welcome-section__index">01 / THE PLATFORM</span>
            <h2>Engineering, connected.</h2>
          </div>
          <p>
            BOTCRAFT AI is an AI-assisted robotics engineering platform designed to help transform
            robot ideas into structured engineering designs.
          </p>
          <p>
            From initial concepts to 2D blueprints, 3D models, component selection, wiring diagrams
            and starter firmware, BOTCRAFT AI aims to bring the robotics development workflow into
            one workspace.
          </p>
        </section>

        <section className="welcome-section" id="features">
          <div className="welcome-section__heading welcome-section__heading--row">
            <div>
              <span className="welcome-section__index">02 / ENGINEERING WORKFLOW</span>
              <h2>One workspace. Many disciplines.</h2>
            </div>
            <span className="welcome-availability"><i /> AVAILABLE IN THE CURRENT MVP</span>
          </div>
          <div className="welcome-features">
            {[
              ['AI Robot Designer', 'Local rule-based design assistance for early concepts.'],
              ['2D Blueprint Designer', 'Schematic block diagrams for component layouts.'],
              ['3D Workshop', 'Interactive, illustrative CSS 3D robot visualization.'],
              ['Component Library', 'Build and manage a project bill of materials.'],
              ['Wiring Studio', 'Explore schematic connections and component pinouts.'],
              ['ESP32 / Arduino Code Generator', 'Generate editable starter firmware templates.'],
              ['Engineering Validation', 'Run local rule-based checks; not a certified review.'],
              ['PDF Reports', 'Export project details and engineering notes.'],
            ].map(([title, description], index) => (
              <article className="welcome-feature" key={title}>
                <span className="welcome-feature__number">{String(index + 1).padStart(2, '0')}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
                <span className="welcome-feature__status">MVP</span>
              </article>
            ))}
          </div>
          <div className="welcome-roadmap">
            <div>
              <span className="welcome-roadmap__label">PLANNED CAPABILITY</span>
              <h3>Full 3D mesh simulation</h3>
              <p>
                The current workshop is a visual MVP. A full Three.js / React Three Fiber scene
                remains a future capability.
              </p>
            </div>
            <span className="welcome-roadmap__badge">PLANNED</span>
          </div>
        </section>

        <section className="welcome-vision">
          <span className="welcome-section__index">03 / OUR VISION</span>
          <h2>Making robotics engineering more accessible by connecting imagination, mathematics, design and real-world hardware.</h2>
          <button className="welcome-go welcome-go--closing" type="button" onClick={onEnter}>
            <span>LET'S GO</span>
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4.5 12h14m-5.5-5.5L18.5 12 13 17.5" />
            </svg>
          </button>
        </section>

        <footer className="loading-footer">
          <p>Imagine It. Engineer It. Build It.</p>
          <div>BOTCRAFT AI <span /> ROBOTICS · MATHEMATICS · DESIGN</div>
        </footer>
      </div>
    </main>
  );
};

export default WelcomePage;
