import numpy as np
from app.schemas import CalculationRequest
from app.services.similarity import compare_to_archetypes
from app.services.worldpop import fetch_population

# Illustrative choice-level assumptions. These are NOT measured demographic rates.
# A selected option changes the scenario estimate; multiple choices within a
# category are treated as alternatives (an approximate union), not multiplied.
CHOICE_RATES = {
    "interests": {
        "Music": .34, "Travel": .22, "Technology": .20, "Books": .18,
        "Movies": .30, "Photography": .12, "Sports": .25, "Art": .14,
        "Nature": .20, "Food": .28,
    },
    "values": {
        "Trust": .48, "Respect": .52, "Kindness": .44, "Honesty": .46,
        "Ambition": .30, "Family": .38, "Independence": .32, "Communication": .42,
    },
    "lifestyle": {
        "Career-oriented": .26, "Adventure": .20, "Family-focused": .34,
        "Creative": .18, "Fitness": .22, "Calm lifestyle": .30,
        "Social": .24, "Learning": .25,
    },
    "relationship_expectations": {
        "Long-term relationship": .42, "Marriage": .30,
        "Casual dating": .24, "Friendship first": .28,
    },
    "communication_styles": {
        "Frequent communication": .32, "Balanced communication": .48,
        "Independent communication": .27,
    },
    "education_preferences": {
        "Diploma": .25, "Undergraduate": .40, "Postgraduate": .24,
        "Doctorate": .08, "No preference": 1.0,
    },
    "career_preferences": {
        "Technology": .18, "Business": .20, "Healthcare": .15,
        "Education": .14, "Engineering": .18, "Arts & media": .12,
        "Public service": .10, "Entrepreneurship": .12, "Other": .30,
    },
    "language_preferences": {
        "Tamil": .45, "English": .55, "Hindi": .28, "Telugu": .18,
        "Malayalam": .14, "Kannada": .12, "Other": .10,
    },
}
DEFAULT_CATEGORY_RATES = {
    "interests": .50, "values": .50, "lifestyle": .60,
    "relationship_expectations": .45, "communication_styles": .60,
    "education_preferences": .55, "career_preferences": .55,
    "language_preferences": .70,
}

def _choice_group_fraction(category, selected, slider_rate):
    """Estimate an illustrative match fraction for selected alternatives."""
    if not selected:
        return None
    rates = CHOICE_RATES[category]
    # Unknown values receive a conservative illustrative rate, never an empirical claim.
    chosen_rates = [rates.get(choice, 0.20) for choice in selected]
    if category == "education_preferences" and "No preference" in selected:
        return 1.0
    # Approximate union for alternatives within a category.
    raw_union = 1.0 - float(np.prod([1.0 - r for r in chosen_rates]))
    default = DEFAULT_CATEGORY_RATES[category]
    # Existing category slider scales the choice-level assumptions.
    scale = (slider_rate / default) if default else 1.0
    return min(1.0, max(0.0, raw_union * scale))

async def calculate_results(request: CalculationRequest):
    pop = await fetch_population(
        request.latitude, request.longitude, request.radius_km,
        request.min_preferred_age, request.max_preferred_age,
        request.partner_genders
    )
    population_considered = int(pop["total_population"])
    eligible = int(pop["partner_population"])
    a = request.assumptions

    groups = [
        ("interests", "Shared interests", request.interests, a.interests_fraction),
        ("values", "Shared values", request.values, a.values_fraction),
        ("lifestyle", "Lifestyle", request.lifestyle, a.lifestyle_fraction),
        ("relationship_expectations", "Relationship expectations", request.relationship_expectations, a.relationship_fraction),
        ("communication_styles", "Communication style", request.communication_styles, a.communication_fraction),
        ("education_preferences", "Education preference", request.education_preferences, a.education_fraction),
        ("career_preferences", "Career preference", request.career_preferences, a.career_fraction),
        ("language_preferences", "Language preference", request.language_preferences, a.language_fraction),
    ]

    factors = [{
        "name": "Age, partner gender & radius", "fraction": 1.0,
        "description": "WorldPop modelled estimate for the selected radius and female/male age-sex categories."
    }]
    effective_rates = []
    for key, label, selected, slider_rate in groups:
        rate = _choice_group_fraction(key, selected, slider_rate)
        if rate is not None:
            effective_rates.append(rate)
            factors.append({
                "name": label, "fraction": round(rate, 6),
                "description": (
                    "Selected: " + ", ".join(selected) +
                    f". Illustrative choice-level scenario rate: {rate:.1%}; "
                    "not measured demographic data."
                )
            })

    preference_fraction = float(np.prod(effective_rates)) if effective_rates else 1.0
    compatible = min(eligible, max(0, round(eligible * preference_fraction)))
    compatible_fraction = compatible / population_considered if population_considered else 0.0
    encounterable = round(compatible * a.exposure_fraction)

    opportunities = a.opportunities_per_year * a.years
    encounter = 1 - (1 - compatible_fraction) ** opportunities if opportunities else 0.0
    rng = np.random.default_rng(42)
    mc = (
        float(np.mean(rng.binomial(opportunities, compatible_fraction, size=20000) > 0))
        if opportunities and 0 < compatible_fraction < 1
        else (1.0 if compatible_fraction >= 1 and opportunities else 0.0)
    )

    similarity, archetype, matches = compare_to_archetypes(
        interests=request.interests, values=request.values,
        lifestyle=request.lifestyle, personality=request.personality,
        relationship_expectations=request.relationship_expectations,
        communication_styles=request.communication_styles,
        education_preferences=request.education_preferences,
        career_preferences=request.career_preferences,
        language_preferences=request.language_preferences,
    )

    return {
        "estimated_compatible_population": compatible,
        "encounterable_population": encounterable,
        "population_considered": population_considered,
        "demographic_population": eligible,
        "worldpop_data_year": pop["data_year"],
        "worldpop_data_source": pop["data_source"],
        "worldpop_note": pop["note"],
        "compatible_fraction": round(compatible_fraction, 8),
        "profile_similarity": similarity,
        "closest_archetype": archetype,
        "archetype_matches": matches,
        "estimated_opportunities": opportunities,
        "encounter_probability": round(encounter, 8),
        "monte_carlo_probability": round(mc, 8),
        "factors": factors,
        "assumptions_note": (
            "Choice-level rates are illustrative scenario assumptions, not observed "
            "population statistics. Multiple choices within a category are treated as "
            "alternatives using an approximate union; selected categories are multiplied "
            "under an independence assumption."
        ),
        "model_note": (
            "WorldPop provides female/male age-sex estimates, not language, education, "
            "career, relationship, communication, orientation or non-binary counts. "
            "Personality archetypes use TF-IDF text similarity, not a trained romantic "
            "compatibility model. Encounter probability is a hypothetical independent-"
            "opportunity scenario. Encounterable population is compatible population "
            "multiplied by the user's social-exposure assumption."
        ),
    }
