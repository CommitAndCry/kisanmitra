"""Schemes routes — get all schemes, check eligibility, what-if simulator."""
import json, os
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from services.eligibility_service import run_eligibility, run_whatif, ALL_SCHEMES

router = APIRouter()

class ProfileBody(BaseModel):
    profile: dict

class WhatIfBody(BaseModel):
    profile: dict
    changes: dict

@router.get("/all")
def get_all_schemes():
    return {"schemes": ALL_SCHEMES, "count": len(ALL_SCHEMES)}

@router.post("/check-eligibility")
def check_eligibility(body: ProfileBody):
    results = run_eligibility(body.profile)
    eligible = [r for r in results if r["eligible"]]
    partial = [r for r in results if r.get("partially_eligible") and not r["eligible"]]
    total_benefit = sum(r["benefit_amount"] for r in eligible)
    return {
        "results": results,
        "summary": {
            "eligible_count": len(eligible),
            "partial_count": len(partial),
            "ineligible_count": len(results) - len(eligible) - len(partial),
            "total_annual_benefit": total_benefit,
        }
    }

@router.post("/whatif")
def whatif_simulator(body: WhatIfBody):
    return run_whatif(body.profile, body.changes)

@router.get("/{scheme_id}")
def get_scheme(scheme_id: str):
    scheme = next((s for s in ALL_SCHEMES if s["id"] == scheme_id), None)
    if not scheme:
        raise HTTPException(status_code=404, detail="Scheme not found")
    return scheme
