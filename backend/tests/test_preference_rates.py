from app.services.calculation import _choice_group_fraction

def test_different_language_choices_have_different_scenario_rates():
    tamil = _choice_group_fraction("language_preferences", ["Tamil"], 0.70)
    hindi = _choice_group_fraction("language_preferences", ["Hindi"], 0.70)
    assert tamil != hindi

def test_multiple_selected_languages_are_alternatives_not_multipliers():
    one = _choice_group_fraction("language_preferences", ["Tamil"], 0.70)
    two = _choice_group_fraction("language_preferences", ["Tamil", "English"], 0.70)
    assert two > one
