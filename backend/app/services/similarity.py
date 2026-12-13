from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

# Illustrative descriptions only. These are not measured populations or real people.
ARCHETYPES = {
    "The Curious Explorer": (
        "travel discovery learning new places culture adventure trying new things open minded "
        "friendship first independent communication undergraduate technology tamil english"
    ),
    "The Creative Soul": (
        "music art photography films creativity imagination expression design "
        "casual dating frequent communication arts media postgraduate english malayalam"
    ),
    "The Grounded Companion": (
        "family trust respect stability kindness honesty emotional support commitment "
        "marriage long term relationship balanced communication family focused education healthcare tamil"
    ),
    "The Ambitious Builder": (
        "career technology entrepreneurship goals discipline growth innovation ambition "
        "long term relationship balanced communication engineering business postgraduate english"
    ),
    "The Quiet Thinker": (
        "books nature reflection calm conversations introvert thoughtful personal growth "
        "friendship first independent communication doctorate learning tamil hindi"
    ),
}


def _clean(values):
    """Normalize optional lists while preserving the user's selected wording."""
    return [str(value).strip() for value in (values or []) if str(value).strip()]


def compare_to_archetypes(
    interests,
    values,
    lifestyle,
    personality,
    relationship_expectations=None,
    communication_styles=None,
    education_preferences=None,
    career_preferences=None,
    language_preferences=None,
):
    """Compare every selected preference category with illustrative text profiles.

    TF-IDF/cosine similarity is lexical text similarity, not a trained compatibility
    model and not evidence about real people's personalities.
    """
    preference_groups = [
        ("Interests", _clean(interests)),
        ("Values", _clean(values)),
        ("Lifestyle", _clean(lifestyle)),
        ("Personality", _clean([personality]) if personality and personality != "Not specified" else []),
        ("Relationship expectations", _clean(relationship_expectations)),
        ("Communication style", _clean(communication_styles)),
        ("Education", _clean(education_preferences)),
        ("Career", _clean(career_preferences)),
        ("Languages", _clean(language_preferences)),
    ]

    # Category labels make the submitted preferences explicit in the text input.
    parts = [f"{category}: {' '.join(items)}" for category, items in preference_groups if items]
    user_text = " . ".join(parts) or "open minded kindness curiosity"

    names = list(ARCHETYPES)
    documents = [user_text] + [ARCHETYPES[name] for name in names]
    matrix = TfidfVectorizer(stop_words="english", ngram_range=(1, 2)).fit_transform(documents)
    scores = cosine_similarity(matrix[0:1], matrix[1:]).flatten()
    ranked = sorted(zip(names, scores), key=lambda item: item[1], reverse=True)

    selected_categories = [category for category, items in preference_groups if items]
    matches = [
        {
            "name": name,
            "similarity": round(float(score), 4),
            "explanation": (
                "Lexical similarity between your selected preferences and an illustrative "
                "profile description; considered categories: "
                + (", ".join(selected_categories) if selected_categories else "none (generic baseline)")
                + "."
            ),
        }
        for name, score in ranked[:3]
    ]
    return round(float(ranked[0][1]), 4), ranked[0][0], matches
