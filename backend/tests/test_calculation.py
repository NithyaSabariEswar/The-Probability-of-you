from app.schemas import CalculationRequest, Assumptions
from app.services.calculation import calculate_results

def test_calculation_zero_factors_returns_zero():
    request = CalculationRequest(
        age=25, country="India", min_preferred_age=23, max_preferred_age=29,
        assumptions=Assumptions(
            population_considered=100_000,
            age_fraction=0, geography_fraction=0.5, interests_fraction=0.5,
            values_fraction=0.5, lifestyle_fraction=0.5,
            opportunities_per_year=10, years=2
        )
    )
    result = calculate_results(request)
    assert result["estimated_compatible_population"] == 0
    assert result["encounter_probability"] == 0

def test_calculation_respects_population_ceiling():
    request = CalculationRequest(
        age=25, country="India", min_preferred_age=23, max_preferred_age=29,
        assumptions=Assumptions(
            population_considered=1000,
            age_fraction=1, geography_fraction=1, interests_fraction=1,
            values_fraction=1, lifestyle_fraction=1,
            opportunities_per_year=10, years=2
        )
    )
    result = calculate_results(request)
    assert result["estimated_compatible_population"] == 1000
    assert result["encounter_probability"] == 1
