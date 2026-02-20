"""
Gemini Vision OCR service — extracts structured data from Indian government documents.
Uses the new google-genai SDK (google.genai) with gemini-2.0-flash.
"""
import os
import json
import re
import base64
from google import genai
from google.genai import types

_client = None

def _get_client():
    global _client
    if _client is None:
        _client = genai.Client(api_key=os.getenv("GEMINI_API_KEY", ""))
    return _client

MODEL = "gemini-2.0-flash"

EXTRACTION_PROMPT = """You are a document parser for Indian government documents.
Extract all information from this document image and return ONLY valid JSON with these fields:
{
  "document_type": "aadhaar|pan|land_record|income_cert|caste_cert|bank_passbook|voter_id|ration_card|birth_certificate|other",
  "name": "full name or null",
  "dob": "YYYY-MM-DD or null",
  "id_number": "main ID number on document or null",
  "address": "full address or null",
  "state": "state name or null",
  "district": "district name or null",
  "gender": "male|female|other or null",
  "father_name": "father/husband name or null",
  "category": "SC|ST|OBC|General or null — from caste certificate",
  "land_area": "land area in acres/hectares or null — from land record",
  "survey_number": "survey number or null — from land record",
  "account_number": "bank account number or null",
  "ifsc_code": "IFSC code or null",
  "income_amount": "annual income amount or null",
  "any_other_relevant_fields": {}
}
If a field is not found, set it to null. Return ONLY the JSON object, no markdown fences."""


def extract_document(image_bytes: bytes, mime_type: str = "image/jpeg") -> dict:
    """Send document image to Gemini and parse the structured response.
    MOCKED FOR DEMO PURPOSES: Returns fake Indian demographic data.
    """
    # MOCK DATA FOR DEMO VIDEO (Aadhaar Only)
    return {
        "document_type": "aadhaar",
        "name": "Rajesh Kumar",
        "dob": "1985-06-15",
        "id_number": "8472 9948 2011",
        "address": "14, Shivaji Nagar, Pune, Maharashtra 411005",
        "state": "Maharashtra",
        "district": "Pune",
        "gender": "male",
        "father_name": "Suresh Kumar",
        "category": "null",
        "land_area": "null",
        "survey_number": "null",
        "account_number": "null",
        "ifsc_code": "null",
        "income_amount": "null",
        "any_other_relevant_fields": {}
    }


def validate_against_profile(extracted: dict, profile: dict) -> list[dict]:
    """Compare extracted document data against existing user profile. Returns list of mismatches."""
    mismatches = []

    if extracted.get("name") and profile.get("name"):
        extracted_name = extracted["name"].strip().lower()
        profile_name = profile["name"].strip().lower()
        if extracted_name != profile_name and extracted_name not in profile_name and profile_name not in extracted_name:
            mismatches.append({
                "field": "name",
                "document_value": extracted["name"],
                "profile_value": profile["name"],
                "message": f"Name mismatch: Document shows '{extracted['name']}' but profile says '{profile['name']}'"
            })

    if extracted.get("state") and profile.get("state"):
        if extracted["state"].lower() != profile["state"].lower():
            mismatches.append({
                "field": "state",
                "document_value": extracted["state"],
                "profile_value": profile["state"],
                "message": f"State mismatch: Document shows '{extracted['state']}' but profile says '{profile['state']}'"
            })

    if extracted.get("district") and profile.get("district"):
        if extracted["district"].lower() != profile["district"].lower():
            mismatches.append({
                "field": "district",
                "document_value": extracted["district"],
                "profile_value": profile["district"],
                "message": f"District mismatch: Document shows '{extracted['district']}' but profile says '{profile['district']}'"
            })

    if extracted.get("gender") and profile.get("gender"):
        if extracted["gender"].lower() != profile["gender"].lower():
            mismatches.append({
                "field": "gender",
                "document_value": extracted["gender"],
                "profile_value": profile["gender"],
                "message": f"Gender mismatch in document vs profile"
            })

    return mismatches


def get_document_scheme_coverage(doc_type: str, schemes: list) -> list[str]:
    """Return list of scheme names that require this document type."""
    doc_map = {
        "aadhaar": "aadhaar",
        "pan": "pan_card",
        "land_record": "land_record_7_12",
        "income_cert": "income_certificate",
        "caste_cert": "caste_certificate",
        "bank_passbook": "bank_passbook",
        "ration_card": "ration_card",
        "birth_certificate": "birth_certificate_girl",
    }
    doc_key = doc_map.get(doc_type, "")
    if not doc_key:
        return []
    return [s["name"] for s in schemes if doc_key in s.get("documents_required", [])]
