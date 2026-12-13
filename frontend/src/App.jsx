import React,{ useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Heart, Orbit, ArrowRight, RotateCcw, Info, Stars } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
const interestOptions = ["Music", "Travel", "Technology", "Books", "Movies", "Photography", "Sports", "Art", "Nature", "Food"];
const valueOptions = ["Trust", "Respect", "Kindness", "Honesty", "Ambition", "Family", "Independence", "Communication"];
const lifestyleOptions = ["Career-oriented", "Adventure", "Family-focused", "Creative", "Fitness", "Calm lifestyle", "Social", "Learning"];
const relationshipOptions = ["Long-term relationship", "Marriage", "Casual dating", "Friendship first"];
const communicationOptions = ["Frequent communication", "Balanced communication", "Independent communication"];
const educationOptions = ["Diploma", "Undergraduate", "Postgraduate", "Doctorate", "No preference"];
const careerOptions = ["Technology", "Business", "Healthcare", "Education", "Engineering", "Arts & media", "Public service", "Entrepreneurship", "Other"];
const languageOptions = ["Tamil", "English", "Hindi", "Telugu", "Malayalam", "Kannada", "Other"];


function MultiSelect({ title, options, selected, onChange }) {
  const toggle = (value) => onChange(selected.includes(value) ? selected.filter(x => x !== value) : [...selected, value]);
  return <fieldset className="field-group"><legend>{title}</legend><div className="chips">
    {options.map(item => <button type="button" key={item} className={`chip ${selected.includes(item) ? "active" : ""}`} onClick={() => toggle(item)}>{item}</button>)}
  </div></fieldset>;
}

function NumberSlider({ label, value, min, max, step = 0.01, onChange, format }) {
  return <div className="slider-field">
    <div className="slider-head"><label>{label}</label><strong>{format ? format(value) : value}</strong></div>
    <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(Number(e.target.value))}/>
  </div>;
}

function App() {
  const [form, setForm] = useState({
    age: 25, latitude: null, longitude: null, radius_km: 25, gender: "prefer_not_to_say", partner_genders: ["woman"], min_preferred_age: 23, max_preferred_age: 30,
    interests: ["Music", "Travel", "Technology"], values: ["Trust", "Respect", "Kindness"],
    lifestyle: ["Career-oriented", "Learning"], personality: "Ambivert",
    relationship_expectations: ["Long-term relationship"],
    communication_styles: ["Balanced communication"],
    education_preferences: [], career_preferences: [], language_preferences: ["Tamil", "English"]
  });
  const [assumptions, setAssumptions] = useState({
    interests_fraction: 0.5, values_fraction: 0.5, lifestyle_fraction: 0.6,
    relationship_fraction: 0.45, communication_fraction: 0.6,
    education_fraction: 0.55, career_fraction: 0.55, language_fraction: 0.7, exposure_fraction: 0.089,
    opportunities_per_year: 24, years: 5
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [locationStatus, setLocationStatus] = useState("Location not selected");

  const update = (key, value) => setForm(prev => ({ ...prev, [key]: value }));
  const updateAssumption = (key, value) => setAssumptions(prev => ({ ...prev, [key]: value }));

  function useMyLocation() {
    if (!navigator.geolocation) { setLocationStatus("Geolocation is not supported by this browser."); return; }
    setLocationStatus("Requesting device location...");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setForm(prev => ({ ...prev, latitude: coords.latitude, longitude: coords.longitude }));
        setLocationStatus(`Location ready (${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)})`);
      },
      err => setLocationStatus(err.code === 1 ? "Location permission denied. Please allow location access." : "Could not retrieve location. Try again."),
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 300000 }
    );
  }

  function togglePartnerGender(value) {
    setForm(prev => ({ ...prev, partner_genders: prev.partner_genders.includes(value) ? prev.partner_genders.filter(x => x !== value) : [...prev.partner_genders, value] }));
  }

  async function calculate(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    setResult(null);
    if (form.latitude == null || form.longitude == null) { setError("Please share your device location before calculating."); setLoading(false); return; }
    if (!form.partner_genders.length) { setError("Select at least one preferred partner gender."); setLoading(false); return; }
    try {
      const response = await fetch(`${API}/api/calculate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, assumptions })
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.detail?.[0]?.msg || "Unable to calculate. Check your inputs and API connection.");
      }
      setResult(await response.json());
      setTimeout(() => document.getElementById("results")?.scrollIntoView({ behavior: "smooth" }), 100);
    } catch (err) {
      setError(err.message || "Could not connect to the calculation service.");
    } finally {
      setLoading(false);
    }
  }

  const reset = () => {
    setResult(null);
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const percent = n => `${(Number(n ?? 0) * 100).toFixed(2)}%`;
  const chartData = result?.factors?.map(f => ({ name: f.name, value: Number(f.fraction ?? 0) * 100 })) || [];

  return <div className="app-shell">
    <div className="stars stars-one"/><div className="stars stars-two"/>
    <nav className="nav container">
      <a className="brand" href="#"><Orbit size={22}/> <span>PROBABILITY <i>OF YOU</i></span></a>
      <span className="nav-note"><span className="live-dot"/> A journey through possibilities</span>
    </nav>

    <main className="container">
      <section className="hero">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7 }} className="hero-copy">
          <div className="eyebrow"><Stars size={15}/> THE MATHEMATICS OF HUMAN CONNECTION</div>
          <h1>Somewhere among<br/> <span>billions of stars,</span><br/>there is a possibility.</h1>
          <p>Explore how many people could match your preferences, and how the chances of crossing paths change with every possibility.</p>
          <a className="primary-link" href="#calculator">Explore your universe <ArrowRight size={17}/></a>
        </motion.div>
        <div className="orbit-art" aria-label="Decorative orbit illustration">
          <div className="orbit orbit-a"/><div className="orbit orbit-b"/><div className="orbit orbit-c"/>
          <div className="planet"><Heart size={30}/></div>
          <span className="spark spark-a">✦</span><span className="spark spark-b">✧</span><span className="spark spark-c">✦</span>
        </div>
      </section>

      <section className="intro-strip">
        <div><span className="step-number">01</span><strong>Your preferences</strong><small>Define what matters to you</small></div>
        <ArrowRight className="strip-arrow"/>
        <div><span className="step-number">02</span><strong>The calculation</strong><small>Explore the assumptions</small></div>
        <ArrowRight className="strip-arrow"/>
        <div><span className="step-number">03</span><strong>Your possibilities</strong><small>See the scenarios</small></div>
      </section>

      <section className="section-heading" id="calculator">
        <div className="eyebrow">YOUR UNIVERSE STARTS HERE</div>
        <h2>Tell us what <em>matters</em> to you.</h2>
        <p>Your answers are used only for this calculation. This application does not save your profile.</p>
      </section>

      <form className="form-card" onSubmit={calculate}>
        <div className="form-section">
          <div className="section-title"><span>01</span><div><h3>Your coordinates</h3><p>A starting point for the simulation.</p></div></div>
          <div className="form-grid">
            <label className="input-label">Your age<input type="number" min="18" max="100" value={form.age} onChange={e => update("age", Number(e.target.value))} required/></label>
            <label className="input-label">Your gender<select value={form.gender} onChange={e => update("gender", e.target.value)}><option value="prefer_not_to_say">Prefer not to say</option><option value="woman">Woman</option><option value="man">Man</option><option value="non_binary">Non-binary</option></select></label>
          </div>
          <div className="location-panel">
            <button type="button" className="calculate-button" onClick={useMyLocation}>Use my current device location</button>
            <p className="privacy-note">{locationStatus}</p>
            <label className="input-label">Search radius<select value={form.radius_km} onChange={e => update("radius_km", Number(e.target.value))}>{[5,10,25,50,100].map(k => <option key={k} value={k}>{k} km</option>)}</select></label>
          </div>
          <fieldset className="field-group"><legend>Preferred partner gender</legend><div className="chips">{[{v:"woman",t:"Woman"},{v:"man",t:"Man"},{v:"non_binary",t:"Non-binary"}].map(x => <button type="button" key={x.v} className={`chip ${form.partner_genders.includes(x.v) ? "active" : ""}`} onClick={() => togglePartnerGender(x.v)}>{x.t}</button>)}</div><small>WorldPop demographic data provides female and male categories only. Non-binary selections cannot be counted separately.</small></fieldset>
        </div>
        <div className="form-section">
          <div className="section-title"><span>02</span><div><h3>Your preferences</h3><p>Set the range you want the model to explore.</p></div></div>
          <div className="form-grid">
            <label className="input-label">Preferred minimum age<input type="number" min="18" max="100" value={form.min_preferred_age} onChange={e => update("min_preferred_age", Number(e.target.value))}/></label>
            <label className="input-label">Preferred maximum age<input type="number" min="18" max="100" value={form.max_preferred_age} onChange={e => update("max_preferred_age", Number(e.target.value))}/></label>
            <label className="input-label">Personality<select value={form.personality} onChange={e => update("personality", e.target.value)}><option>Not specified</option><option>Introvert</option><option>Extrovert</option><option>Ambivert</option></select></label>
          </div>
          <MultiSelect title="Interests" options={interestOptions} selected={form.interests} onChange={v => update("interests", v)}/>
          <MultiSelect title="Important values" options={valueOptions} selected={form.values} onChange={v => update("values", v)}/>
          <MultiSelect title="Lifestyle" options={lifestyleOptions} selected={form.lifestyle} onChange={v => update("lifestyle", v)}/>
          <div className="section-title preference-subtitle"><span>03</span><div><h3>Deeper preferences</h3><p>These are weighted scenario preferences, not strict requirements.</p></div></div>
          <MultiSelect title="Relationship expectations" options={relationshipOptions} selected={form.relationship_expectations} onChange={v => update("relationship_expectations", v)}/>
          <MultiSelect title="Communication style" options={communicationOptions} selected={form.communication_styles} onChange={v => update("communication_styles", v)}/>
          <MultiSelect title="Education preference" options={educationOptions} selected={form.education_preferences} onChange={v => update("education_preferences", v)}/>
          <MultiSelect title="Career preference" options={careerOptions} selected={form.career_preferences} onChange={v => update("career_preferences", v)}/>
          <MultiSelect title="Language preference" options={languageOptions} selected={form.language_preferences} onChange={v => update("language_preferences", v)}/>
        </div>

        <details className="assumptions">
          <summary><Info size={17}/> Model assumptions <span>Adjust the illustrative rates used in the calculation</span></summary>
          <div className="assumption-content">
            <p className="assumption-warning">These are hypothetical fractions, not verified demographic statistics. Change them to explore different scenarios.</p>
            <NumberSlider label="Shared interests" value={assumptions.interests_fraction} min={0} max={1} onChange={v => updateAssumption("interests_fraction", v)} format={percent}/>
            <NumberSlider label="Shared values" value={assumptions.values_fraction} min={0} max={1} onChange={v => updateAssumption("values_fraction", v)} format={percent}/>
            <NumberSlider label="Lifestyle match" value={assumptions.lifestyle_fraction} min={0} max={1} onChange={v => updateAssumption("lifestyle_fraction", v)} format={percent}/>
            <NumberSlider label="Relationship expectations match" value={assumptions.relationship_fraction} min={0} max={1} onChange={v => updateAssumption("relationship_fraction", v)} format={percent}/>
            <NumberSlider label="Communication style match" value={assumptions.communication_fraction} min={0} max={1} onChange={v => updateAssumption("communication_fraction", v)} format={percent}/>
            <NumberSlider label="Education preference match" value={assumptions.education_fraction} min={0} max={1} onChange={v => updateAssumption("education_fraction", v)} format={percent}/>
            <NumberSlider label="Career preference match" value={assumptions.career_fraction} min={0} max={1} onChange={v => updateAssumption("career_fraction", v)} format={percent}/>
            <NumberSlider label="Language preference match" value={assumptions.language_fraction} min={0} max={1} onChange={v => updateAssumption("language_fraction", v)} format={percent}/>
            <NumberSlider label="Social exposure assumption" value={assumptions.exposure_fraction} min={0} max={1} onChange={v => updateAssumption("exposure_fraction", v)} format={percent}/>
            <div className="form-grid">
              <label className="input-label">Social opportunities per year<input type="number" min="0" max="100000" value={assumptions.opportunities_per_year} onChange={e => updateAssumption("opportunities_per_year", Number(e.target.value))}/></label>
              <label className="input-label">Years in scenario<input type="number" min="0" max="100" value={assumptions.years} onChange={e => updateAssumption("years", Number(e.target.value))}/></label>
            </div>
          </div>
        </details>

        {error && <div className="error-box">{error}</div>}
        <button className="calculate-button" type="submit" disabled={loading}>
          {loading ? "Exploring the possibilities..." : <>Calculate my probability <Sparkles size={18}/></>}
        </button>
        <p className="privacy-note"><Heart size={13}/> Your preferences are not stored by this application.</p>
      </form>

      {result && <motion.section id="results" className="results-section" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}>
        <div className="section-heading"><div className="eyebrow">YOUR RESULTS ARE READY</div><h2>A universe of <em>possibilities.</em></h2><p>Based on the assumptions you selected.</p></div>
        <div className="result-grid">
          <div className="result-card result-main">
            <span className="result-label">ESTIMATED PEOPLE YOU MAY ENCOUNTER</span>
            <strong className="big-number">{Number(result.encounterable_population ?? Math.round(Number(result.estimated_compatible_population ?? 0) * Number(assumptions.exposure_fraction ?? 0))).toLocaleString("en-IN")}</strong>
            <p>Illustrative accessible share of your compatible population based on your social exposure assumption.</p>
            <small>Exposure assumption: {percent(assumptions.exposure_fraction)}</small>
            <div className="result-divider"/>
            <span className="result-label">TOTAL POSSIBLE MATCHES</span>
            <strong className="medium-number">{Number(result.estimated_compatible_population ?? 0).toLocaleString("en-IN")}</strong>
            <small>Age/gender-eligible population: {Number(result.demographic_population ?? 0).toLocaleString("en-IN")} · Radius: {form.radius_km} km · Data year: {result.worldpop_data_year ?? "—"}</small>
          </div>
          <div className="result-card">
            <span className="result-label">ILLUSTRATIVE TEXT SIMILARITY</span>
            <strong className="medium-number">{percent(result.profile_similarity)}</strong>
            <p>Closest archetype: <b>{result.closest_archetype}</b></p>
            <small>Similarity to example descriptions, not a romantic compatibility score.</small>
          </div>
          <div className="result-card">
            <span className="result-label">HYPOTHETICAL ENCOUNTER SCENARIO</span>
            <strong className="medium-number">{percent(result.encounter_probability)}</strong>
            <p>Across {Number(result.estimated_opportunities ?? 0).toLocaleString("en-IN")} modeled opportunities.</p>
            <small>Monte Carlo check: {percent(result.monte_carlo_probability)}</small>
          </div>
        </div>
        <div className="result-card chart-card">
          <div><span className="result-label">THE ASSUMPTIONS</span><h3>What shaped your estimate?</h3></div>
          <div className="chart-wrap"><ResponsiveContainer width="100%" height={260}>
            <BarChart data={chartData} layout="vertical" margin={{ left: 20, right: 25 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#29304a"/>
              <XAxis type="number" domain={[0, 100]} tickFormatter={v => `${v}%`} stroke="#9298ad"/>
              <YAxis type="category" dataKey="name" width={125} stroke="#c4c7d5" tick={{fontSize: 12}}/>
              <Tooltip formatter={v => `${Number(v).toFixed(1)}%`} contentStyle={{background:"#151a31",border:"1px solid #343b59",borderRadius:10}}/>
              <Bar dataKey="value" fill="#a78bfa" radius={[0, 7, 7, 0]}/>
            </BarChart>
          </ResponsiveContainer></div>
        </div>
        <div className="result-card explanation-card">
          <h3>Your probability, explained</h3>
          <p>{result.assumptions_note}</p><p>{result.model_note}</p><p>{result.worldpop_note} Source: {result.worldpop_data_source}.</p>
          <div className="archetypes"><h4>Closest illustrative profile descriptions</h4>
            {(result.archetype_matches ?? []).map(item => <div className="archetype-row" key={item.name}><span>{item.name}</span><b>{percent(item.similarity)}</b></div>)}
          </div>
        </div>
        <div className="closing-quote"><Stars/><p>"The universe doesn't promise that two people will meet. But it holds more possibilities than we can imagine."</p><span>THE PROBABILITY OF YOU</span></div>
        <button className="reset-button" onClick={reset}><RotateCcw size={16}/> Explore another possibility</button>
      </motion.section>}

      <footer><div className="brand"><Orbit size={18}/> <span>PROBABILITY <i>OF YOU</i></span></div><p>An exploration of mathematics, possibility and human connection.</p><small>Educational simulation · Not a prediction of romantic outcomes</small></footer>
    </main>
  </div>;
}

export default App;
