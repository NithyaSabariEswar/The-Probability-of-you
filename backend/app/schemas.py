from pydantic import BaseModel, Field, model_validator
from typing import List, Literal

class Assumptions(BaseModel):
    interests_fraction: float = Field(default=0.50, ge=0, le=1)
    values_fraction: float = Field(default=0.50, ge=0, le=1)
    lifestyle_fraction: float = Field(default=0.60, ge=0, le=1)
    relationship_fraction: float = Field(default=0.45, ge=0, le=1)
    communication_fraction: float = Field(default=0.60, ge=0, le=1)
    education_fraction: float = Field(default=0.55, ge=0, le=1)
    career_fraction: float = Field(default=0.55, ge=0, le=1)
    language_fraction: float = Field(default=0.70, ge=0, le=1)
    exposure_fraction: float = Field(default=0.089, ge=0, le=1)
    opportunities_per_year: int = Field(default=24, ge=0, le=100000)
    years: int = Field(default=5, ge=0, le=100)

class CalculationRequest(BaseModel):
    age: int = Field(ge=18, le=100)
    latitude: float = Field(ge=-60, le=84)
    longitude: float = Field(ge=-180, le=180)
    radius_km: int = Field(default=25, ge=1, le=100)
    gender: Literal["woman", "man", "non_binary", "prefer_not_to_say"]
    partner_genders: List[Literal["woman", "man", "non_binary"]] = Field(min_length=1, max_length=3)
    min_preferred_age: int = Field(ge=18, le=100)
    max_preferred_age: int = Field(ge=18, le=100)
    interests: List[str] = Field(default_factory=list, max_length=20)
    values: List[str] = Field(default_factory=list, max_length=20)
    lifestyle: List[str] = Field(default_factory=list, max_length=20)
    personality: str = Field(default="Not specified", max_length=40)
    relationship_expectations: List[str] = Field(default_factory=list, max_length=4)
    communication_styles: List[str] = Field(default_factory=list, max_length=3)
    education_preferences: List[str] = Field(default_factory=list, max_length=5)
    career_preferences: List[str] = Field(default_factory=list, max_length=10)
    language_preferences: List[str] = Field(default_factory=list, max_length=20)
    assumptions: Assumptions = Field(default_factory=Assumptions)

    @model_validator(mode="after")
    def validate_age_range(self):
        if self.min_preferred_age > self.max_preferred_age:
            raise ValueError("Minimum preferred age must not exceed maximum preferred age.")
        return self

class FactorResult(BaseModel):
    name: str
    fraction: float
    description: str

class ArchetypeMatch(BaseModel):
    name: str
    similarity: float
    explanation: str

class CalculationResponse(BaseModel):
    estimated_compatible_population: int
    encounterable_population: int
    population_considered: int
    demographic_population: int
    worldpop_data_year: int
    worldpop_data_source: str
    worldpop_note: str
    compatible_fraction: float
    profile_similarity: float
    closest_archetype: str
    archetype_matches: List[ArchetypeMatch]
    estimated_opportunities: int
    encounter_probability: float
    monte_carlo_probability: float
    factors: List[FactorResult]
    assumptions_note: str
    model_note: str
