from datetime import datetime, timezone
from typing import Literal, Optional
from pydantic import BaseModel, Field


class TreatmentRecord(BaseModel):
    id: str
    name: str = Field(..., min_length=2)
    cancer_type: str = Field(..., min_length=2)
    modality: Literal[
        "Immunotherapy & CAR-T",
        "Targeted Small Molecule",
        "mRNA & Cancer Vaccine",
        "Protein & Gene Editing",
        "Radiation & Combination",
    ]
    evidence_stage: Literal[
        "FDA / EMA Approved",
        "Phase III Trial",
        "Phase II Trial",
        "Phase I / Preclinical",
    ]
    effectiveness_headline: str = Field(..., min_length=2)
    plain_summary: str = Field(..., min_length=10)
    clinical_mechanism: str = Field(..., min_length=10)
    primary_endpoint: str = Field(..., min_length=2)
    target_protein: Optional[str] = None
    source_doi_or_url: str = Field(..., min_length=4)
    contributor: str = Field(..., min_length=2)
    created_at: str = Field(
        default_factory=lambda: datetime.now(timezone.utc).isoformat()
    )


class PaperRecord(BaseModel):
    id: str
    title: str = Field(..., min_length=4)
    authors: str = Field(..., min_length=2)
    journal_year: str = Field(..., min_length=4)
    cancer_focus: str = Field(..., min_length=2)
    plain_takeaway: str = Field(..., min_length=10)
    technical_notes: str = Field(..., min_length=10)
    doi_or_url: str = Field(..., min_length=4)
    contributor: str = Field(..., min_length=2)
    created_at: str = Field(
        default_factory=lambda: datetime.now(timezone.utc).isoformat()
    )


class ToolRecord(BaseModel):
    id: str
    name: str = Field(..., min_length=2)
    category: Literal[
        "Protein Structure & Folding",
        "De Novo Protein Design",
        "Molecular Docking & Drug AI",
        "Clinical Literature & Trials AI",
        "Genomics & Variant Interpretation",
    ]
    plain_purpose: str = Field(..., min_length=8)
    technical_spec: str = Field(..., min_length=8)
    repo_or_url: str = Field(..., min_length=4)
    license: str = Field(default="MIT")
    contributor: str = Field(..., min_length=2)
    created_at: str = Field(
        default_factory=lambda: datetime.now(timezone.utc).isoformat()
    )
