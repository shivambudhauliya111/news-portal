import { useState, useEffect, useRef } from "react";

// ─── Data ────────────────────────────────────────────────────────────────────
const CATEGORIES = ["All", "Politics", "Sports", "Technology", "Entertainment", "Health", "Business", "Science"];

const NEWS_DATA = [
  { id: 1, category: "Technology", title: "India's Semiconductor Mission Achieves Breakthrough in 3nm Chip Design", summary: "ISRO-backed research consortium announces indigenous chip fabrication capable of competing with global giants, marking a historic milestone for India's tech sector.", author: "Rajesh Kumar", time: "2 hours ago", readTime: "4 min", trending: true, featured: true },
  { id: 2, category: "Politics", title: "Parliament Passes Landmark Digital Governance Bill Amid Nationwide Debate", summary: "The bill mandates real-time transparency in public fund allocation and introduces AI-driven audit mechanisms for government expenditures.", author: "Priya Sharma", time: "3 hours ago", readTime: "5 min", trending: true, featured: false },
  { id: 3, category: "Sports", title: "Indian Cricket Team Scripts History with Series Sweep in Australia", summary: "Rohit Sharma's men complete a clean 4-0 series sweep Down Under, the first such achievement in 90 years of bilateral cricket between the two nations.", author: "Anil Mehta", time: "1 hour ago", readTime: "3 min", trending: true, featured: false },
  { id: 4, category: "Health", title: "AIIMS Develops AI Diagnostic Tool That Detects 47 Diseases from Blood Sample", summary: "A revolutionary multi-disease diagnostic platform developed by AIIMS Delhi promises to transform rural healthcare delivery across India's tier-3 cities.", author: "Dr. Sunita Rao", time: "5 hours ago", readTime: "6 min", trending: false, featured: false },
  { id: 5, category: "Entertainment", title: "Bollywood Breaks Global Box Office Record with ₹3000 Crore Opening Weekend", summary: "The most anticipated Indian film of the decade shatters every existing record, beating Hollywood blockbusters in international markets including the US and UK.", author: "Kavya Menon", time: "4 hours ago", readTime: "3 min", trending: true, featured: false },
  { id: 6, category: "Business", title: "Reliance-TATA Joint Venture Announces ₹50,000 Crore Green Energy Investment", summary: "India's two largest conglomerates form an unprecedented alliance targeting net-zero electricity supply to 200 million homes by 2032.", author: "Suresh Bansal", time: "6 hours ago", readTime: "5 min", trending: false, featured: false },
  { id: 7, category: "Science", title: "IIT Bombay Team Discovers Novel Material That Converts Humidity into Electricity", summary: "The hygroscopic energy harvesting material could power remote IoT sensors and wearable devices without any battery, using only ambient moisture.", author: "Dr. Abhijit Das", time: "8 hours ago", readTime: "7 min", trending: false, featured: false },
  { id: 8, category: "Politics", title: "G20 Summit: PM Modi Proposes Global AI Ethics Framework at New Delhi Meet", summary: "India's bold proposal calls for an internationally binding charter governing the deployment of artificial intelligence in warfare, surveillance, and healthcare.", author: "Neha Joshi", time: "9 hours ago", readTime: "4 min", trending: false, featured: false },
  { id: 9, category: "Sports", title: "Neeraj Chopra Sets New World Record at Diamond League, Throws 92.3m", summary: "The Olympic champion delivers a jaw-dropping performance in Zurich, surpassing the 27-year-old world record and cementing India's dominance in athletics.", author: "Vikram Singh", time: "30 min ago", readTime: "2 min", trending: true, featured: false },
  { id: 10, category: "Technology", title: "ISRO Successfully Tests Reusable Launch Vehicle in Third Consecutive Trial", summary: "India's space agency inches closer to fully reusable rocket technology that could reduce satellite launch costs by 80%, opening new commercial frontiers.", author: "Rahul Nair", time: "12 hours ago", readTime: "5 min", trending: false, featured: false },
  { id: 11, category: "Health", title: "New Study Links Excessive Screen Time to Accelerated Brain Aging in Teenagers", summary: "A landmark 10-year study covering 80,000 Indian adolescents reveals alarming neurological changes linked to more than 6 hours of daily screen exposure.", author: "Dr. Meera Patel", time: "11 hours ago", readTime: "5 min", trending: true, featured: false },
  { id: 12, category: "Business", title: "Startup India Reports Record 1.5 Lakh New Registrations in Q1 2026", summary: "India's startup ecosystem continues to boom with tier-2 and tier-3 cities accounting for 43% of new registrations, fueled by digital infrastructure growth.", author: "Amit Gupta", time: "14 hours ago", readTime: "4 min", trending: false, featured: false },
];

const CAT_COLORS = {
  Politics: { bg: "#1e3a5f", accent: "#4a90d9", light: "#dbeafe" },
  Sports: { bg: "#1a4731", accent: "#22c55e", light: "#dcfce7" },
  Technology: { bg: "#2d1b69", accent: "#a78bfa", light: "#ede9fe" },
  Entertainment: { bg: "#5b1a1a", accent: "#f87171", light: "#fee2e2" },
  Health: { bg: "#1a3a4a", accent: "#38bdf8", light: "#e0f2fe" },
  Business: { bg: "#3a2800", accent: "#f59e0b", light: "#fef3c7" },
  Science: { bg: "#1a3a2a", accent: "#10b981", light: "#d1fae5" },
  All: { bg: "#1a1a2e", accent: "#e94560", light: "#ffe4e9" },
};

// ─── Article Modal ────────────────────────────────────────────────────────────
function ArticleModal({ article, onClose, savedIds, onToggleSave }) {
  const [fullText, setFullText] = useState("");
  const [loading, setLoading] = useState(true);
  const [aiInsight, setAiInsight] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [displayed, setDisplayed] = useState("");
  const [typing, setTyping] = useState(false);
  const colors = CAT_COLORS[article.category] || CAT_COLORS["All"];

  useEffect(() => {
    document.body.style.overflow = "hidden";
    generateFullArticle();
    return () => { document.body.style.overflow = ""; };
  }, [article.id]);

  useEffect(() => {
    if (!typing || !aiInsight) return;
    let i = 0;
    setDisplayed("");
    const iv = setInterval(() => {
      i++;
      setDisplayed(aiInsight.slice(0, i));
      if (i >= aiInsight.length) { clearInterval(iv); setTyping(false); }
    }, 16);
    return () => clearInterval(iv);
  }, [aiInsight, typing]);

  async function generateFullArticle() {
    setLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{ role: "user", content: `Write a realistic, detailed 4-paragraph Indian news article body (no headline/byline) for:\nTitle: "${article.title}"\nSummary: "${article.summary}"\nCategory: ${article.category}\nUse journalistic tone, Indian context, factual-sounding details.` }]
        })
      });
      const data = await res.json();
      setFullText(data.content?.map(b => b.text || "").join("") || article.summary);
    } catch {
      setFullText(article.summary + "\n\nFull content temporarily unavailable. Please refresh.");
    }
    setLoading(false);
  }

  async function getAiInsight() {
    if (aiLoading || aiInsight) return;
    setAiLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{ role: "user", content: `Provide a sharp 2-sentence analytical insight about this Indian news story — its significance, implications, and what readers should watch for.\nTitle: "${article.title}"\nSummary: "${article.summary}"` }]
        })
      });
      const data = await res.json();
      const text = data.content?.map(b => b.text || "").join("") || "Unable to generate insight.";
      setAiInsight(text);
      setTyping(true);
    } catch {
      setAiInsight("AI insight unavailable at this time.");
      setTyping(true);
    }
    setAiLoading(false);
  }

  return (
    <div onClick={onClose} style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", zIndex: 1000,
      display: "flex", alignItems: "center", justifyContent: "center", padding: "20px",
      backdropFilter: "blur(8px)", animation: "fadeIn 0.2s ease",
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: "#0f0f1a", borderRadius: 16, maxWidth: 760, width: "100%",
        maxHeight: "90vh", overflowY: "auto", border: "1px solid #2a2a3f",
        boxShadow: `0 0 60px ${colors.accent}22`,
        animation: "slideUp 0.3s ease",
      }}>
        {/* Header band */}
        <div style={{ background: `linear-gradient(135deg, ${colors.bg}, #0f0f1a)`, padding: "28px 32px 24px", borderBottom: "1px solid #2a2a3f" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
            <span style={{ background: colors.accent, color: "#fff", fontSize: 10, fontWeight: 800, letterSpacing: "0.12em", padding: "4px 10px", borderRadius: 4, fontFamily: "monospace" }}>
              {article.category.toUpperCase()}
            </span>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => onToggleSave(article.id)} style={{
                background: savedIds.includes(article.id) ? colors.accent : "transparent",
                border: `1px solid ${colors.accent}`, borderRadius: 6, color: savedIds.includes(article.id) ? "#fff" : colors.accent,
                cursor: "pointer", fontSize: 12, padding: "5px 12px", fontFamily: "'Courier New', monospace",
              }}>
                {savedIds.includes(article.id) ? "✓ Saved" : "+ Save"}
              </button>
              <button onClick={onClose} style={{ background: "#1a1a2e", border: "1px solid #333", borderRadius: 6, color: "#888", cursor: "pointer", padding: "5px 10px", fontSize: 14 }}>✕</button>
            </div>
          </div>
          <h2 style={{ margin: "0 0 12px", fontSize: 22, lineHeight: 1.35, color: "#f0ede4", fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 700 }}>
            {article.title}
          </h2>
          <div style={{ display: "flex", gap: 16, fontSize: 12, color: "#666", fontFamily: "monospace" }}>
            <span>✍ {article.author}</span>
            <span>⏱ {article.time}</span>
            <span>📖 {article.readTime} read</span>
          </div>
        </div>

        {/* AI Insight */}
        <div style={{ padding: "18px 32px", borderBottom: "1px solid #1e1e2e" }}>
          {!aiInsight && !aiLoading && (
            <button onClick={getAiInsight} style={{
              display: "flex", alignItems: "center", gap: 8, background: "linear-gradient(135deg, #1a1a2e, #2a1a3e)",
              border: `1px solid ${colors.accent}44`, borderRadius: 10, padding: "10px 18px",
              color: colors.accent, cursor: "pointer", fontSize: 13, fontFamily: "monospace", width: "100%",
              transition: "all 0.2s",
            }}>
              <span style={{ fontSize: 16 }}>✦</span> Generate AI Insight for this story
            </button>
          )}
          {aiLoading && (
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 0", color: colors.accent, fontFamily: "monospace", fontSize: 13 }}>
              <span style={{ animation: "spin 1s linear infinite", display: "inline-block" }}>◌</span> Analyzing story...
            </div>
          )}
          {aiInsight && (
            <div style={{ background: `${colors.bg}88`, border: `1px solid ${colors.accent}33`, borderRadius: 10, padding: "14px 18px" }}>
              <div style={{ fontSize: 10, color: colors.accent, letterSpacing: "0.1em", fontFamily: "monospace", marginBottom: 8 }}>✦ AI INSIGHT</div>
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.7, color: "#c8c4bb", fontStyle: "italic" }}>
                {typing ? displayed : aiInsight}
                {typing && <span style={{ animation: "blink 0.7s infinite" }}>|</span>}
              </p>
            </div>
          )}
        </div>

        {/* Article Body */}
        <div style={{ padding: "24px 32px 32px" }}>
          {loading ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {[1, 2, 3, 4].map(i => (
                <div key={i} style={{ height: 16, background: "#1e1e2e", borderRadius: 4, width: i === 4 ? "60%" : "100%", animation: "pulse 1.5s infinite" }} />
              ))}
            </div>
          ) : (
            <div style={{ fontSize: 15, lineHeight: 1.85, color: "#b8b4aa", fontFamily: "Georgia, serif" }}>
              {fullText.split("\n\n").filter(Boolean).map((para, i) => (
                <p key={i} style={{ margin: "0 0 20px", textAlign: "justify" }}>{para.trim()}</p>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function NewsPortal() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [savedIds, setSavedIds] = useState([]);
  const [showSaved, setShowSaved] = useState(false);
  const [tickerPos, setTickerPos] = useState(0);
  const searchRef = useRef(null);
  const tickerRef = useRef(null);

  // Ticker animation
  useEffect(() => {
    const iv = setInterval(() => setTickerPos(p => p - 1), 18);
    return () => clearInterval(iv);
  }, []);

  const tickerNews = NEWS_DATA.filter(a => a.trending).map(a => a.title).join("  •  ");

  const filtered = NEWS_DATA.filter(a => {
    const matchCat = activeCategory === "All" || a.category === activeCategory;
    const matchSearch = !searchQuery || a.title.toLowerCase().includes(searchQuery.toLowerCase()) || a.summary.toLowerCase().includes(searchQuery.toLowerCase()) || a.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchSaved = !showSaved || savedIds.includes(a.id);
    return matchCat && matchSearch && matchSaved;
  });

  const featured = filtered.find(a => a.featured) || filtered[0];
  const rest = featured ? filtered.filter(a => a.id !== featured.id) : filtered;
  const trending = NEWS_DATA.filter(a => a.trending).slice(0, 5);
  const colors = CAT_COLORS[activeCategory] || CAT_COLORS["All"];

  function toggleSave(id) {
    setSavedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=Crimson+Pro:ital,wght@0,300;0,400;0,600;1,400&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-track { background: #0a0a12; } ::-webkit-scrollbar-thumb { background: #2a2a3f; border-radius: 3px; }
        @keyframes fadeIn { from { opacity:0 } to { opacity:1 } }
        @keyframes slideUp { from { transform: translateY(30px); opacity:0 } to { transform: translateY(0); opacity:1 } }
        @keyframes spin { to { transform: rotate(360deg) } }
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }
        @keyframes pulse { 0%,100%{opacity:0.4} 50%{opacity:0.7} }
        @keyframes fadeInUp { from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)} }
        .card-hover { transition: transform 0.22s ease, box-shadow 0.22s ease; cursor: pointer; }
        .card-hover:hover { transform: translateY(-4px); }
        .cat-btn { transition: all 0.18s ease; }
        .cat-btn:hover { opacity: 1 !important; }
        .search-input:focus { outline: none; border-color: #e94560 !important; }
        .ticker-wrap { overflow: hidden; white-space: nowrap; }
      `}</style>

      <div style={{ minHeight: "100vh", background: "#080810", color: "#e0ddd6", fontFamily: "'Crimson Pro', Georgia, serif" }}>

        {/* ── TOP BAR ── */}
        <div style={{ background: "#e94560", padding: "5px 0" }}>
          <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, letterSpacing: "0.1em", color: "#fff", fontWeight: 500 }}>
              🇮🇳 INDIA'S TRUSTED NEWS SOURCE
            </span>
            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: "#ffdddd" }}>
              {new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
            </span>
          </div>
        </div>

        {/* ── HEADER ── */}
        <header style={{ background: "#0a0a14", borderBottom: "1px solid #1e1e30", position: "sticky", top: 0, zIndex: 50, boxShadow: "0 4px 24px rgba(0,0,0,0.5)" }}>
          <div style={{ maxWidth: 1200, margin: "0 auto", padding: "16px 24px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              {/* Logo */}
              <div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                  <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 36, fontWeight: 900, color: "#fff", lineHeight: 1, letterSpacing: "-1px" }}>भारत</span>
                  <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 36, fontWeight: 900, background: "linear-gradient(135deg, #e94560, #ff6b6b)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", lineHeight: 1 }}>Live</span>
                </div>
                <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 9, letterSpacing: "0.2em", color: "#555", marginTop: 1 }}>ONLINE NEWS PORTAL</div>
              </div>

              {/* Actions */}
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                {/* Search toggle */}
                <button onClick={() => { setShowSearch(s => !s); setShowSaved(false); setTimeout(() => searchRef.current?.focus(), 80); }}
                  style={{ background: showSearch ? "#e94560" : "#1a1a28", border: "1px solid #2a2a3f", borderRadius: 8, color: "#ccc", cursor: "pointer", padding: "8px 14px", fontFamily: "'DM Mono', monospace", fontSize: 12, display: "flex", alignItems: "center", gap: 6 }}>
                  🔍 {showSearch ? "Close" : "Search"}
                </button>
                {/* Saved */}
                <button onClick={() => { setShowSaved(s => !s); setShowSearch(false); }}
                  style={{ background: showSaved ? "#e94560" : "#1a1a28", border: "1px solid #2a2a3f", borderRadius: 8, color: "#ccc", cursor: "pointer", padding: "8px 14px", fontFamily: "'DM Mono', monospace", fontSize: 12, position: "relative" }}>
                  🔖 Saved {savedIds.length > 0 && <span style={{ background: "#e94560", color: "#fff", borderRadius: "50%", fontSize: 9, padding: "1px 5px", marginLeft: 4 }}>{savedIds.length}</span>}
                </button>
              </div>
            </div>

            {/* Search bar */}
            {showSearch && (
              <div style={{ marginBottom: 12, animation: "fadeInUp 0.2s ease" }}>
                <input ref={searchRef} className="search-input" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search news by title, category, topic..."
                  style={{ width: "100%", padding: "12px 18px", background: "#111120", border: "1px solid #2a2a3f", borderRadius: 10, color: "#e0ddd6", fontFamily: "'Crimson Pro', serif", fontSize: 16, transition: "border-color 0.2s" }} />
                {searchQuery && <div style={{ fontSize: 12, color: "#555", fontFamily: "'DM Mono', monospace", marginTop: 5 }}>{filtered.length} result(s) for "{searchQuery}"</div>}
              </div>
            )}

            {/* Category Nav */}
            <nav style={{ display: "flex", gap: 4, overflowX: "auto", paddingBottom: 4 }}>
              {CATEGORIES.map(cat => {
                const isActive = activeCategory === cat;
                const cc = CAT_COLORS[cat] || CAT_COLORS["All"];
                return (
                  <button key={cat} className="cat-btn"
                    onClick={() => { setActiveCategory(cat); setShowSaved(false); }}
                    style={{
                      background: isActive ? cc.accent : "transparent",
                      border: `1px solid ${isActive ? cc.accent : "#2a2a3f"}`,
                      borderRadius: 20, color: isActive ? "#fff" : "#666",
                      cursor: "pointer", padding: "5px 14px", fontFamily: "'DM Mono', monospace",
                      fontSize: 11, letterSpacing: "0.05em", whiteSpace: "nowrap",
                      opacity: isActive ? 1 : 0.75, fontWeight: isActive ? 600 : 400,
                    }}>
                    {cat}
                  </button>
                );
              })}
            </nav>
          </div>
        </header>

        {/* ── TICKER ── */}
        <div style={{ background: "#12121e", borderBottom: "1px solid #1e1e30", padding: "8px 0", overflow: "hidden" }}>
          <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", gap: 14 }}>
            <span style={{ background: "#e94560", color: "#fff", fontSize: 9, fontFamily: "'DM Mono', monospace", letterSpacing: "0.15em", padding: "3px 9px", borderRadius: 3, flexShrink: 0, fontWeight: 700 }}>TRENDING</span>
            <div className="ticker-wrap" style={{ flex: 1 }}>
              <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: "#888", display: "inline-block", transform: `translateX(${tickerPos % (tickerNews.length * 8 + 1200)}px)`, transition: "none", whiteSpace: "nowrap" }}>
                {tickerNews} &nbsp;&nbsp;&nbsp; {tickerNews}
              </span>
            </div>
          </div>
        </div>

        {/* ── MAIN CONTENT ── */}
        <main style={{ maxWidth: 1200, margin: "0 auto", padding: "28px 24px 60px" }}>
          {/* Section heading */}
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 24 }}>
            <h2 style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, letterSpacing: "0.15em", color: "#444", textTransform: "uppercase", flexShrink: 0 }}>
              {showSaved ? `SAVED ARTICLES` : searchQuery ? `SEARCH RESULTS` : activeCategory === "All" ? "LATEST NEWS" : activeCategory.toUpperCase()}
            </h2>
            <div style={{ flex: 1, height: 1, background: "linear-gradient(90deg, #2a2a3f, transparent)" }} />
            {!showSaved && !searchQuery && (
              <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: "#333" }}>{filtered.length} stories</span>
            )}
          </div>

          {filtered.length === 0 ? (
            <div style={{ textAlign: "center", padding: "80px 20px", color: "#333" }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>{showSaved ? "🔖" : "🔍"}</div>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 13 }}>{showSaved ? "No saved articles yet." : "No results found."}</div>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 28, alignItems: "start" }}>

              {/* ── LEFT: Featured + Grid ── */}
              <div>
                {/* Featured card */}
                {featured && (
                  <div className="card-hover" onClick={() => setSelectedArticle(featured)}
                    style={{
                      background: `linear-gradient(145deg, ${CAT_COLORS[featured.category]?.bg || "#1a1a2e"}, #0f0f1a)`,
                      border: `1px solid ${CAT_COLORS[featured.category]?.accent || "#e94560"}33`,
                      borderRadius: 16, padding: "32px", marginBottom: 24,
                      boxShadow: `0 8px 40px ${CAT_COLORS[featured.category]?.accent || "#e94560"}18`,
                      animation: "fadeInUp 0.4s ease",
                    }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                      <div style={{ display: "flex", gap: 8 }}>
                        <span style={{ background: "#e94560", color: "#fff", fontSize: 9, fontFamily: "'DM Mono', monospace", letterSpacing: "0.15em", padding: "3px 9px", borderRadius: 3, fontWeight: 700 }}>FEATURED</span>
                        <span style={{ background: CAT_COLORS[featured.category]?.accent, color: "#fff", fontSize: 9, fontFamily: "'DM Mono', monospace", letterSpacing: "0.12em", padding: "3px 9px", borderRadius: 3 }}>
                          {featured.category.toUpperCase()}
                        </span>
                      </div>
                      {featured.trending && <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: "#f59e0b" }}>🔥 Trending</span>}
                    </div>
                    <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 26, lineHeight: 1.3, color: "#f0ede4", marginBottom: 14, fontWeight: 700 }}>
                      {featured.title}
                    </h1>
                    <p style={{ fontSize: 16, lineHeight: 1.75, color: "#888", marginBottom: 18 }}>{featured.summary}</p>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: "#444", display: "flex", gap: 16 }}>
                        <span>{featured.author}</span>
                        <span>{featured.time}</span>
                        <span>{featured.readTime} read</span>
                      </div>
                      <button onClick={e => { e.stopPropagation(); toggleSave(featured.id); }}
                        style={{ background: savedIds.includes(featured.id) ? "#e94560" : "transparent", border: "1px solid #e94560", borderRadius: 6, color: savedIds.includes(featured.id) ? "#fff" : "#e94560", cursor: "pointer", padding: "5px 14px", fontFamily: "'DM Mono', monospace", fontSize: 11 }}>
                        {savedIds.includes(featured.id) ? "✓ Saved" : "+ Save"}
                      </button>
                    </div>
                  </div>
                )}

                {/* Articles grid */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                  {rest.map((article, i) => {
                    const cc = CAT_COLORS[article.category] || CAT_COLORS["All"];
                    return (
                      <div key={article.id} className="card-hover" onClick={() => setSelectedArticle(article)}
                        style={{
                          background: "#0e0e1c", border: "1px solid #1e1e2e", borderRadius: 12, padding: 20,
                          boxShadow: "0 2px 12px rgba(0,0,0,0.3)",
                          animation: `fadeInUp 0.4s ease ${i * 0.06}s both`,
                          borderLeft: `3px solid ${cc.accent}`,
                        }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                          <span style={{ background: `${cc.accent}22`, color: cc.accent, fontSize: 9, fontFamily: "'DM Mono', monospace", letterSpacing: "0.1em", padding: "3px 8px", borderRadius: 3 }}>
                            {article.category.toUpperCase()}
                          </span>
                          {article.trending && <span style={{ fontSize: 10, color: "#f59e0b" }}>🔥</span>}
                        </div>
                        <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 15, lineHeight: 1.4, color: "#d8d4cc", marginBottom: 10, fontWeight: 700 }}>
                          {article.title}
                        </h3>
                        <p style={{ fontSize: 13, lineHeight: 1.65, color: "#555", marginBottom: 14, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                          {article.summary}
                        </p>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: "#333" }}>{article.time} · {article.readTime}</span>
                          <button onClick={e => { e.stopPropagation(); toggleSave(article.id); }}
                            style={{ background: "none", border: "none", cursor: "pointer", color: savedIds.includes(article.id) ? "#e94560" : "#333", fontSize: 14 }}>
                            {savedIds.includes(article.id) ? "🔖" : "📑"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* ── RIGHT SIDEBAR ── */}
              <div style={{ position: "sticky", top: 120 }}>
                {/* Trending */}
                <div style={{ background: "#0e0e1c", border: "1px solid #1e1e2e", borderRadius: 12, padding: 20, marginBottom: 20 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                    <span style={{ background: "#e94560", width: 3, height: 16, borderRadius: 2, display: "block" }} />
                    <h3 style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, letterSpacing: "0.12em", color: "#666", textTransform: "uppercase" }}>Trending Now</h3>
                  </div>
                  {trending.map((a, i) => (
                    <div key={a.id} className="card-hover" onClick={() => setSelectedArticle(a)}
                      style={{ display: "flex", gap: 12, padding: "12px 0", borderBottom: i < trending.length - 1 ? "1px solid #1a1a28" : "none" }}>
                      <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, fontWeight: 900, color: "#1e1e2e", lineHeight: 1, flexShrink: 0, minWidth: 24 }}>{i + 1}</span>
                      <div>
                        <div style={{ fontSize: 9, fontFamily: "'DM Mono', monospace", color: CAT_COLORS[a.category]?.accent, marginBottom: 4, letterSpacing: "0.08em" }}>{a.category.toUpperCase()}</div>
                        <div style={{ fontSize: 13, lineHeight: 1.45, color: "#aaa", fontFamily: "'Playfair Display', serif" }}>{a.title}</div>
                        <div style={{ fontSize: 10, color: "#333", fontFamily: "'DM Mono', monospace", marginTop: 4 }}>{a.time}</div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Categories panel */}
                <div style={{ background: "#0e0e1c", border: "1px solid #1e1e2e", borderRadius: 12, padding: 20 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                    <span style={{ background: "#a78bfa", width: 3, height: 16, borderRadius: 2, display: "block" }} />
                    <h3 style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, letterSpacing: "0.12em", color: "#666", textTransform: "uppercase" }}>Browse by Category</h3>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {CATEGORIES.filter(c => c !== "All").map(cat => {
                      const cc = CAT_COLORS[cat];
                      const count = NEWS_DATA.filter(a => a.category === cat).length;
                      return (
                        <button key={cat} className="cat-btn"
                          onClick={() => { setActiveCategory(cat); setShowSaved(false); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                          style={{
                            display: "flex", justifyContent: "space-between", alignItems: "center",
                            background: activeCategory === cat ? `${cc.bg}` : "transparent",
                            border: `1px solid ${activeCategory === cat ? cc.accent + "55" : "#1e1e2e"}`,
                            borderRadius: 8, padding: "9px 12px", cursor: "pointer",
                            color: activeCategory === cat ? cc.accent : "#555",
                          }}>
                          <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11 }}>{cat}</span>
                          <span style={{ background: `${cc.accent}22`, color: cc.accent, borderRadius: 10, fontSize: 10, padding: "1px 7px", fontFamily: "'DM Mono', monospace" }}>{count}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>

        {/* ── FOOTER ── */}
        <footer style={{ background: "#06060e", borderTop: "1px solid #1a1a28", padding: "28px 24px", textAlign: "center" }}>
          <div style={{ maxWidth: 1200, margin: "0 auto" }}>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 900, color: "#fff", marginBottom: 6 }}>
              भारत<span style={{ background: "linear-gradient(135deg, #e94560, #ff6b6b)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Live</span>
            </div>
            <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: "#333", letterSpacing: "0.1em", marginBottom: 16 }}>ONLINE NEWS PORTAL · GLA UNIVERSITY PROJECT · B.TECH CSE 3RD YEAR</div>
            <div style={{ display: "flex", justifyContent: "center", gap: 24, fontFamily: "'DM Mono', monospace", fontSize: 10, color: "#2a2a3f" }}>
              <span>MERN STACK</span><span>·</span><span>REACT.JS FRONTEND</span><span>·</span><span>NODE.JS BACKEND</span><span>·</span><span>MONGODB DATABASE</span>
            </div>
          </div>
        </footer>

      </div>

      {/* Article Modal */}
      {selectedArticle && (
        <ArticleModal
          article={selectedArticle}
          onClose={() => setSelectedArticle(null)}
          savedIds={savedIds}
          onToggleSave={toggleSave}
        />
      )}
    </>
  );
}
