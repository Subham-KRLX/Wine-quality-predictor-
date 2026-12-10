from typing import Annotated, Literal, Optional
from pydantic import BaseModel, Field, model_validator


Measurement = Annotated[float, Field(ge=0, allow_inf_nan=False)]


class WineFeatures(BaseModel):
    fixed_acidity: Measurement = Field(..., alias="fixed acidity")
    volatile_acidity: Measurement = Field(..., alias="volatile acidity")
    citric_acid: Measurement = Field(..., alias="citric acid")
    residual_sugar: Measurement = Field(..., alias="residual sugar")
    chlorides: Measurement = Field(..., alias="chlorides")
    free_sulfur_dioxide: Measurement = Field(..., alias="free sulfur dioxide")
    total_sulfur_dioxide: Measurement = Field(..., alias="total sulfur dioxide")
    density: float = Field(..., gt=0, allow_inf_nan=False)
    pH: Measurement = Field(..., le=14)
    sulphates: Measurement
    alcohol: Measurement = Field(..., le=100)
    type: int = Field(..., strict=True, ge=0, le=1, description="0 for red, 1 for white")

    @model_validator(mode="after")
    def validate_sulfur(self):
        if self.free_sulfur_dioxide > self.total_sulfur_dioxide:
            raise ValueError("Free SO2 cannot exceed total SO2")
        return self

    class Config:
        populate_by_name = True
        json_schema_extra = {
            "example": {
                "fixed acidity": 7.4,
                "volatile acidity": 0.7,
                "citric acid": 0.0,
                "residual sugar": 1.9,
                "chlorides": 0.076,
                "free sulfur dioxide": 11.0,
                "total sulfur dioxide": 34.0,
                "density": 0.9978,
                "pH": 3.51,
                "sulphates": 0.56,
                "alcohol": 9.4,
                "type": 0,
            }
        }


class Driver(BaseModel):
    feature: str
    value: float
    typical: float = Field(..., description="Median reading for wines of the same type")
    effect: float = Field(..., description="Score change caused by this reading versus the typical value")
    good_low: float = Field(..., description="Lower quartile among wines rated 7 or higher")
    good_high: float = Field(..., description="Upper quartile among wines rated 7 or higher")


class PredictionResponse(BaseModel):
    quality_score: float
    quality_label: str
    good_probability: float = Field(..., ge=0, le=1, description="Estimated chance of a rating of 7 or higher")
    feature_importance: dict[str, float] = {}
    score_low: Optional[float] = Field(None, description="10th percentile of the forest's tree scores")
    score_high: Optional[float] = Field(None, description="90th percentile of the forest's tree scores")
    agreement: Optional[Literal["high", "medium", "low"]] = None
    drivers: Optional[list[Driver]] = None
