# The Probability of You

A single-user, no-database React + FastAPI application exploring compatible-population estimates and hypothetical encounter probabilities.

## Important scientific note

This is an educational probability simulator, not a soulmate predictor. It does not know the actual number of compatible people or the real probability that someone will meet a partner.

The compatible-population estimate uses explicit, user-adjustable assumptions. The compatibility language feature compares the user's preference text with a few illustrative archetypes using TF-IDF and cosine similarity. Those archetypes are examples, not real people or a trained romantic-compatibility model.

The encounter model assumes independent random opportunities:
`P(at least one encounter) = 1 - (1 - p)^m`
where `p = estimated compatible population / population considered` and `m` is the number of opportunities. Real-life encounters are not random or independent, so treat this as a simplified scenario.

## Architecture

- `frontend/`: React + Vite user interface
- `backend/`: FastAPI API, transparent calculation engine, TF-IDF similarity demo, Monte Carlo simulation
- No database, accounts, or persistent profile storage.
- The frontend sends preferences to the API for calculation. The API does not persist them.

## Requirements

- Node.js 20+
- Python 3.10+

## Run locally

### 1. Start the backend

Windows PowerShell:

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

If PowerShell blocks activation, run:
```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

Backend: http://127.0.0.1:8000  
API docs: http://127.0.0.1:8000/docs

### 2. Start the frontend

Open another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:5173

## How the MVP works

1. User enters age, preferred age range, location label, interests, values, and lifestyle.
2. User adjusts transparent assumptions in the "Model assumptions" section.
3. FastAPI estimates the compatible pool by multiplying the selected population by the assumed filter fractions.
4. TF-IDF + cosine similarity compares preference text to illustrative archetype descriptions. This is a text similarity demo, not a learned compatibility predictor.
5. The encounter simulator calculates a simplified chance across the user's selected number of opportunities and years, then runs a Monte Carlo check.
6. Results are returned to the browser and are not saved.

## Next development steps

- Replace illustrative archetypes with an ethically sourced, consent-based dataset if one becomes available.
- Add uncertainty ranges and sensitivity analysis.
- Add geographic population data only with a clearly identified, reliable source.
- Add unit tests and Playwright end-to-end tests.
- Add deployment configuration and production CORS settings.


## WorldPop location integration (updated)
- The frontend requests device location only after the user clicks the location button.
- Selectable radius: 5, 10, 25, 50 or 100 km.
- FastAPI builds an approximate 72-vertex circular GeoJSON polygon and queries WorldPop `/v3/agesex` for the selected age range and partner sex categories.
- Current WorldPop age-sex categories are female and male only. Non-binary identity is accepted in the UI but cannot be counted from this dataset; if it is the only selected partner category, the result reports zero with an explicit limitation rather than inventing a count.
- The WorldPop query sends the approximate location polygon to WorldPop. No coordinates are stored by this application.
- WorldPop API documentation: https://api.worldpop.org/v3/documentation
- WorldPop estimates are modelled demographic counts, not live people counts or romantic compatibility data.


## Additional weighted preference categories

The calculator supports optional selections for relationship expectations, communication style, education, career and languages. They are not strict eligibility filters: selecting a category applies a user-adjustable illustrative match-rate assumption in the scenario calculation. Empty categories are skipped. These rates are not derived from WorldPop or measured population surveys. Their multiplication assumes independence and should be interpreted as a scenario, not a real-world count of compatible people.

Backend deployment CORS is configured with the `FRONTEND_ORIGINS` environment variable (comma-separated exact origins). Local defaults include Vite ports 5173 and 5174. In production, set this variable to the exact deployed frontend origin(s).


## Preference calculation notes
The backend now uses illustrative, option-specific scenario rates. Changing a selected
option can change the estimated compatible population. Multiple choices within one
category are treated as alternatives using an approximate union; category groups are
then multiplied assuming independence. These are adjustable scenario assumptions,
not measured demographic statistics. WorldPop does not provide the selected
language, education, career, relationship or communication distributions.

The response includes `encounterable_population`, calculated as compatible population
multiplied by the `exposure_fraction` assumption. The frontend displays this separately
from total possible matches.
