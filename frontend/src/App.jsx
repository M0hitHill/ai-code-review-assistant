import { useMemo, useState } from "react";

const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
const starterCode = `def get_user(users, user_id):
    for user in users:
        if user["id"] == user_id:
            return user

    return None
`;

const severityOrder = ["critical", "high", "medium", "low", "info"];

export default function App() {
  const [code, setCode] = useState(starterCode);
  const [language, setLanguage] = useState("python");
  const [focus, setFocus] = useState("correctness, security, performance");
  const [review, setReview] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const findings = useMemo(
    () => [...(review?.findings || [])].sort(
      (a, b) => severityOrder.indexOf(a.severity) - severityOrder.indexOf(b.severity)
    ),
    [review]
  );

  async function handleReview(event) {
    event.preventDefault();
    setError("");
    setReview(null);
    if (!code.trim()) {
      setError("Paste some code before starting a review.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, language, focus }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.detail || `Review failed (HTTP ${response.status}).`);
      }
      setReview(data);
    } catch (err) {
      setError(err.message || "Could not reach the API. Check that the backend is running.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="ReviewForge home">
          <span className="brand-mark">R</span>
          <span>review<span className="brand-accent">forge</span></span>
        </a>
        <span className="top-tag"><i /> AI CODE REVIEW WORKSPACE</span>
        <a className="github-link" href="https://github.com/M0hitHill/ai-code-review-assistant" target="_blank" rel="noreferrer">GitHub ↗</a>
      </header>

      <section className="hero">
        <p className="eyebrow">WRITE BETTER CODE</p>
        <h1>Ship with <span>confidence.</span></h1>
        <p className="hero-copy">A second set of eyes for your code. Find potential bugs, security risks, and improvements before they reach production.</p>
      </section>

      <form className="workspace" onSubmit={handleReview}>
        <section className="editor-panel">
          <div className="panel-heading">
            <div><span className="step">01</span><div><h2>Your code</h2><p>Paste a snippet to inspect</p></div></div>
            <span className="live-pill"><i /> READY</span>
          </div>
          <div className="editor-toolbar">
            <label htmlFor="language">LANGUAGE</label>
            <select id="language" value={language} onChange={(e) => setLanguage(e.target.value)}>
              {["python", "javascript", "typescript", "java", "cpp", "go", "rust", "php", "ruby", "sql", "other"].map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
            <span className="file-label">⌘ snippet.{language === "python" ? "py" : language === "javascript" ? "js" : language}</span>
          </div>
          <textarea
            className="code-input"
            spellCheck="false"
            autoCapitalize="off"
            autoComplete="off"
            aria-label="Code to review"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Paste your code here..."
          />
          <div className="editor-footer"><span>{code.length.toLocaleString()} / 20,000 characters</span><button type="button" className="text-button" onClick={() => { setCode(""); setReview(null); setError(""); }}>Clear code</button></div>
          <label className="focus-label" htmlFor="focus">REVIEW FOCUS</label>
          <input id="focus" className="focus-input" value={focus} maxLength={300} onChange={(e) => setFocus(e.target.value)} />
          <button className="review-button" type="submit" disabled={loading || !code.trim()}>
            {loading ? <><span className="spinner" /> Reviewing your code...</> : <>Analyze code <span>→</span></>}
          </button>
          <p className="privacy-note">Your code is sent to the configured AI provider for analysis. Do not submit secrets or code you cannot share.</p>
        </section>

        <section className="results-panel" aria-live="polite">
          <div className="panel-heading">
            <div><span className="step">02</span><div><h2>Review report</h2><p>Insights and recommendations</p></div></div>
            {review && <span className="result-count">{findings.length} FINDINGS</span>}
          </div>
          {error && <div className="error-box"><strong>Review unavailable</strong><p>{error}</p></div>}
          {!review && !error && <div className="empty-state"><div className="empty-icon">⌁</div><h3>Your insights live here.</h3><p>Run an analysis to get a structured report on your code quality.</p><div className="empty-lines"><span /><span /><span /></div></div>}
          {review && <div className="report">
            <div className="summary-card"><span className="section-kicker">OVERVIEW</span><h3>{review.summary}</h3><p>{review.overall_assessment}</p></div>
            <div className="section-title"><h3>Findings</h3><span>{findings.length} total</span></div>
            {findings.length === 0 && <p className="positive-note">No findings were returned. This does not prove the code is bug-free.</p>}
            {findings.map((item, index) => <article className="finding" key={`${item.title}-${index}`}>
              <div className="finding-top"><span className={`severity ${item.severity}`}>{item.severity}</span><span className="category">{item.category}</span>{item.line && <span className="line-ref">LINE {item.line}</span>}</div>
              <h4>{item.title}</h4><p>{item.explanation}</p><div className="recommendation"><b>Suggested fix</b><span>{item.recommendation}</span></div>
            </article>)}
            {review.strengths?.length > 0 && <div className="list-section"><h3>What looks good</h3><ul>{review.strengths.map((item, i) => <li key={i}>{item}</li>)}</ul></div>}
            {review.next_steps?.length > 0 && <div className="list-section"><h3>Next steps</h3><ul>{review.next_steps.map((item, i) => <li key={i}>{item}</li>)}</ul></div>}
            <p className="disclaimer">AI output can be wrong or incomplete. Verify findings with tests and human review.</p>
          </div>}
        </section>
      </form>
      <footer><span>REVIEWFORGE <span className="brand-accent">© 2026</span></span><span>BUILT FOR DEVELOPERS · VERIFY BEFORE YOU SHIP</span></footer>
    </main>
  );
}
