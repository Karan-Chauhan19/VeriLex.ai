import io
import os
import tempfile
from typing import Dict, Any, Union

from django.views.decorators.csrf import csrf_exempt
from django.http import JsonResponse, HttpRequest
from django.contrib.auth.decorators import login_required
from django.utils.decorators import method_decorator

from rest_framework.decorators import api_view, permission_classes, authentication_classes, parser_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.authentication import TokenAuthentication, SessionAuthentication
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework import status

from langchain_huggingface import HuggingFaceEndpoint  # kept if we want to switch back later

# Workaround for Pydantic forward-ref resolution in some environments (safe no-op if not needed)
try:
    HuggingFaceEndpoint.model_rebuild(force=True)
except Exception:
    pass

try:
    import docx2txt
except Exception:
    docx2txt = None

try:
    from pypdf import PdfReader
except Exception:
    PdfReader = None


def _extract_text_from_upload(file_obj) -> str:
    name = getattr(file_obj, "name", "uploaded")
    lower = name.lower()
    content = file_obj.read()
    if lower.endswith(".pdf") and PdfReader is not None:
        reader = PdfReader(io.BytesIO(content))
        text_parts = []
        for page in reader.pages:
            try:
                text_parts.append(page.extract_text() or "")
            except Exception:
                continue
        return "\n".join(text_parts).strip()
    if (lower.endswith(".docx") or lower.endswith(".doc")) and docx2txt is not None:
        tmp_file = None
        try:
            suffix = ".docx" if lower.endswith(".docx") else ".doc"
            tmp_file = tempfile.NamedTemporaryFile(delete=False, suffix=suffix)
            tmp_file.write(content)
            tmp_file.flush()
            tmp_file.close()
            return (docx2txt.process(tmp_file.name) or "").strip()
        except Exception:
            # fall through to utf-8 decode
            pass
        finally:
            if tmp_file is not None:
                try:
                    os.remove(tmp_file.name)
                except Exception:
                    pass
    # Fallback: assume text
    try:
        return content.decode("utf-8", errors="ignore")
    except Exception:
        return ""


def _build_client_and_model(model_name: str | None = None):
    """Return (client, model_id) for HF Inference API."""
    from huggingface_hub import InferenceClient

    model_id = model_name or os.environ.get("HF_MODEL", "microsoft/Phi-3-mini-4k-instruct")
    api_key = os.environ.get("HUGGINGFACEHUB_API_TOKEN")
    client = InferenceClient(model=model_id, token=api_key)
    return client, model_id


def _analyze_text(text: str, model_name: str = None) -> Dict[str, Any]:
    # Build a clear single-string prompt (avoid chat wrappers to reduce edge cases)
    prompt_str = (
        "You are a legal document analyzer. Analyze this document and return a JSON with these keys:\n"
        "- summary: Provide a concise summary of what this case/document is about (e.g., 'This case is about a contractual dispute between...')\n"
        "- key_facts: List important factual details like dates, amounts, decisions, verdicts (e.g., 'Date of filing: Jan 1, 2021; Verdict: Plaintiff wins...')\n"
        "- parties_involved: List the main parties with their roles (e.g., 'Plaintiff: John Doe, Defendant: XYZ Ltd.')\n"
        "- applicable_laws: List specific laws, acts, sections mentioned or relevant (e.g., 'Contract Act, Section 10; Arbitration Act, Section 7')\n"
        "- section_highlights: List important clauses, sections, or provisions with brief explanations (e.g., 'Important clause violated was section 9 of agreement...')\n\n"
        f"Document: {text[:4000]}\n\n"
        "Return ONLY valid JSON. JSON:"
    )

    client, model_id = _build_client_and_model(model_name)

    def _hf_generate(prompt: str) -> str:
        try:
            out = client.text_generation(
                prompt=prompt,
                max_new_tokens=512,
                temperature=0.2,
                top_p=0.9,
                repetition_penalty=1.05,
            )
            result = out if isinstance(out, str) else str(out)
            return result
        except StopIteration:
            return ""
        except Exception as gen_exc:
            raise gen_exc

    content = _hf_generate(prompt_str)
    # Best-effort JSON parse, tolerate minor formatting from small LLMs
    import json, re
    try:
        # Extract JSON block if wrapped
        match = re.search(r"\{[\s\S]*\}$", content.strip())
        if match:
            content = match.group(0)
        data = json.loads(content)
        if not isinstance(data, dict):
            raise ValueError("Not a dict")
        for key in ["summary","key_facts","parties_involved","applicable_laws","section_highlights"]:
            data.setdefault(key, [])
    except Exception:
        data = {"summary": [], "key_facts": [], "parties_involved": [], "applicable_laws": [], "section_highlights": []}

    # Enhanced fallback: if JSON parsing fails, create intelligent analysis
    if not data or all(not v for v in data.values()):
        import re
        
        # Extract basic info from text
        lines = text.split('\n')
        words = text.split()
        
        # Try to extract meaningful summary
        summary_parts = []
        if 'case' in text.lower():
            summary_parts.append("This appears to be a legal case document")
        if 'contract' in text.lower() or 'agreement' in text.lower():
            summary_parts.append("involving contractual matters")
        if 'dispute' in text.lower() or 'conflict' in text.lower():
            summary_parts.append("with a dispute between parties")
        if not summary_parts:
            summary_parts.append("This is a legal document requiring analysis")
        
        data["summary"] = [" ".join(summary_parts)]
        
        # Extract key facts (dates, amounts, decisions)
        facts = []
        # Look for dates
        date_patterns = [
            r'\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b',  # DD/MM/YYYY
            r'\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* \d{1,2},? \d{4}\b',  # Month DD, YYYY
            r'\b\d{4}\b'  # Just year
        ]
        for pattern in date_patterns:
            dates = re.findall(pattern, text, re.IGNORECASE)
            if dates:
                facts.append(f"Document contains dates: {', '.join(set(dates[:3]))}")
                break
        
        # Look for amounts/money
        amounts = re.findall(r'\$\d+(?:,\d{3})*(?:\.\d{2})?|\d+(?:,\d{3})*(?:\.\d{2})?\s*(?:dollars?|USD|rupees?|INR)', text, re.IGNORECASE)
        if amounts:
            facts.append(f"Monetary amounts mentioned: {', '.join(set(amounts[:2]))}")
        
        # Look for verdict/decision keywords
        verdict_keywords = ['verdict', 'judgment', 'decision', 'ruling', 'award', 'settlement', 'dismissed', 'granted', 'denied']
        for keyword in verdict_keywords:
            if keyword in text.lower():
                facts.append(f"Document contains {keyword} information")
                break
        
        if not facts:
            facts.append("Document contains legal proceedings and factual details")
        
        data["key_facts"] = facts
        
        # Extract parties more intelligently
        parties = []
        # Look for plaintiff/defendant patterns
        plaintiff_match = re.search(r'plaintiff[:\s]+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)', text, re.IGNORECASE)
        if plaintiff_match:
            parties.append(f"Plaintiff: {plaintiff_match.group(1)}")
        
        defendant_match = re.search(r'defendant[:\s]+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)', text, re.IGNORECASE)
        if defendant_match:
            parties.append(f"Defendant: {defendant_match.group(1)}")
        
        # Look for company names
        companies = re.findall(r'\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*\s+(?:Ltd|LLC|Inc|Corp|Company|Corporation)\b', text)
        if companies:
            # Remove duplicates and limit to 2 companies
            unique_companies = list(dict.fromkeys(companies))  # Preserves order while removing duplicates
            parties.extend([f"Company: {company}" for company in unique_companies[:2]])
        
        # If no parties found, look for capitalized names
        if not parties:
            potential_names = re.findall(r'\b[A-Z][a-z]+ [A-Z][a-z]+\b', text)
            skip_terms = {'case summary', 'case no', 'high court', 'district court', 'supreme court', 'court of', 'date of', 'filed on', 'before the'}
            filtered_names = [name for name in potential_names if name.lower() not in skip_terms and len(name.split()) == 2]
            if filtered_names:
                parties.append(f"Party: {filtered_names[0]}")
        
        data["parties_involved"] = parties if parties else ["Parties to be identified from document"]
        
        # Extract laws and legal concepts
        laws = []
        # Look for specific acts and sections
        act_patterns = [
            r'\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*\s+Act)\b',
            r'\b(Section\s+\d+)\b',
            r'\b(Article\s+\d+)\b',
            r'\b(Clause\s+\d+)\b'
        ]
        for pattern in act_patterns:
            matches = re.findall(pattern, text)
            if matches:
                # Remove duplicates and limit to 3 per pattern
                unique_matches = list(dict.fromkeys(matches))
                laws.extend(unique_matches[:3])
        
        # Look for legal terms (filter out basic role terms)
        legal_terms = re.findall(r'\b(contract|agreement|law|legal|arbitration|mediation|settlement|breach|damages|compensation|injunction|specific\s+performance|tort|negligence|fraud|misrepresentation)\b', text.lower())
        if legal_terms:
            # Remove duplicates and limit to 3 legal terms
            unique_terms = list(dict.fromkeys(legal_terms))
            laws.extend([term.title() for term in unique_terms[:3]])
        
        # Remove any remaining duplicates from the final laws list
        data["applicable_laws"] = list(dict.fromkeys(laws)) if laws else ["Legal framework to be determined from document content"]
        
        # Extract section highlights
        highlights = []
        # Look for numbered sections
        sections = re.findall(r'\b(Section\s+\d+[^.]*\.)', text, re.IGNORECASE)
        if sections:
            # Remove duplicates and limit to 3 sections
            unique_sections = list(dict.fromkeys(sections))
            highlights.extend([f"Important section: {section}" for section in unique_sections[:3]])
        
        # Look for clauses
        clauses = re.findall(r'\b(Clause\s+\d+[^.]*\.)', text, re.IGNORECASE)
        if clauses:
            # Remove duplicates and limit to 2 clauses
            unique_clauses = list(dict.fromkeys(clauses))
            highlights.extend([f"Key clause: {clause}" for clause in unique_clauses[:2]])
        
        # Look for important keywords
        important_terms = ['violation', 'breach', 'damages', 'compensation', 'injunction', 'specific performance']
        for term in important_terms:
            if term in text.lower():
                highlights.append(f"Document mentions {term} as important consideration")
                break
        
        if not highlights:
            highlights.append("Document contains important legal provisions and clauses")
        
        # Remove any remaining duplicates from highlights
        data["section_highlights"] = list(dict.fromkeys(highlights))
    return data


@api_view(["POST"])
@authentication_classes([TokenAuthentication, SessionAuthentication])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser])
def analyze_document(request: HttpRequest):
    """
    Multipart/form-data with `file` (pdf/docx/txt) or `text` body.
    Optional: `model` to override Ollama model (default llama3.2:3b).
    """
    uploaded = request.FILES.get("file")
    text = request.POST.get("text")
    model = request.POST.get("model")

    if uploaded is None and not text:
        return JsonResponse({"detail": "Provide file or text"}, status=status.HTTP_400_BAD_REQUEST)

    if uploaded is not None:
        try:
            text = _extract_text_from_upload(uploaded)
        except Exception as exc:
            return JsonResponse({"ok": False, "detail": f"Failed to read file: {exc}"}, status=status.HTTP_400_BAD_REQUEST)

    if not text or not text.strip():
        return JsonResponse({"detail": "No readable text in document"}, status=status.HTTP_400_BAD_REQUEST)

    try:
        analysis = _analyze_text(text[:200000], model)
        return JsonResponse({"ok": True, "analysis": analysis})
    except Exception as exc:
        # More verbose error in dev
        return JsonResponse({"ok": False, "detail": f"{type(exc).__name__}: {exc}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


