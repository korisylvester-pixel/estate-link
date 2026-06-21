from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Any
from datetime import datetime
from app.models.models import LeadStatus, LeadType, PropertyType, PropertyListing, CRMStage


# ── Auth ──────────────────────────────────────────────────────────────────────
class UserCreate(BaseModel):
    email: EmailStr
    full_name: str
    password: str
    agency_name: Optional[str] = None
    phone: Optional[str] = None


class UserOut(BaseModel):
    id: int
    email: str
    full_name: str
    agency_name: Optional[str]
    phone: Optional[str]
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# ── Leads ─────────────────────────────────────────────────────────────────────
class LeadCreate(BaseModel):
    full_name: str
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    whatsapp: Optional[str] = None
    lead_type: LeadType = LeadType.buyer
    preferred_location: Optional[str] = None
    budget_min: Optional[float] = None
    budget_max: Optional[float] = None
    property_type: Optional[PropertyType] = None
    timeline_days: Optional[int] = None
    source: Optional[str] = None
    notes: Optional[str] = None


class LeadUpdate(BaseModel):
    full_name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    lead_type: Optional[LeadType] = None
    status: Optional[LeadStatus] = None
    intent_score: Optional[int] = Field(None, ge=0, le=100)
    preferred_location: Optional[str] = None
    budget_min: Optional[float] = None
    budget_max: Optional[float] = None
    timeline_days: Optional[int] = None
    crm_stage: Optional[CRMStage] = None
    notes: Optional[str] = None
    tags: Optional[List[str]] = None


class LeadOut(BaseModel):
    id: int
    full_name: str
    email: Optional[str]
    phone: Optional[str]
    whatsapp: Optional[str]
    lead_type: LeadType
    status: LeadStatus
    intent_score: int
    preferred_location: Optional[str]
    budget_min: Optional[float]
    budget_max: Optional[float]
    property_type: Optional[PropertyType]
    timeline_days: Optional[int]
    source: Optional[str]
    notes: Optional[str]
    tags: List[Any]
    crm_stage: CRMStage
    created_at: datetime
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True


# ── Properties ────────────────────────────────────────────────────────────────
class PropertyCreate(BaseModel):
    title: str
    description: Optional[str] = None
    property_type: PropertyType
    listing_type: PropertyListing
    price: float
    price_negotiable: bool = True
    location: str
    address: Optional[str] = None
    area: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    bedrooms: Optional[int] = None
    bathrooms: Optional[int] = None
    size_sqm: Optional[float] = None
    year_built: Optional[int] = None
    amenities: List[str] = []
    images: List[str] = []
    is_featured: bool = False


class PropertyOut(BaseModel):
    id: int
    title: str
    description: Optional[str]
    property_type: PropertyType
    listing_type: PropertyListing
    price: float
    price_negotiable: bool
    location: str
    address: Optional[str]
    area: Optional[str]
    bedrooms: Optional[int]
    bathrooms: Optional[int]
    size_sqm: Optional[float]
    year_built: Optional[int]
    amenities: List[Any]
    images: List[Any]
    is_featured: bool
    is_active: bool
    views: int
    inquiries: int
    ai_valuation: Optional[float]
    rental_yield: Optional[float]
    created_at: datetime

    class Config:
        from_attributes = True


# ── CRM ───────────────────────────────────────────────────────────────────────
class CRMDealCreate(BaseModel):
    lead_id: int
    property_id: Optional[int] = None
    stage: CRMStage = CRMStage.new_lead
    deal_value: Optional[float] = None
    notes: Optional[str] = None


class CRMDealOut(BaseModel):
    id: int
    lead_id: int
    property_id: Optional[int]
    stage: CRMStage
    deal_value: Optional[float]
    notes: Optional[str]
    created_at: datetime
    lead: Optional[LeadOut] = None

    class Config:
        from_attributes = True


# ── Chatbot ───────────────────────────────────────────────────────────────────
class ChatMessage(BaseModel):
    role: str  # user | assistant
    content: str


class ChatRequest(BaseModel):
    session_id: str
    message: str
    channel: str = "web"


class ChatResponse(BaseModel):
    session_id: str
    reply: str
    lead_captured: bool = False
    suggested_properties: List[Any] = []


# ── Valuation ─────────────────────────────────────────────────────────────────
class ValuationRequest(BaseModel):
    address: str
    property_type: PropertyType
    size_sqm: float
    bedrooms: Optional[int] = None
    year_built: Optional[int] = None
    area: str


class ValuationResult(BaseModel):
    estimated_value: float
    price_per_sqm: float
    area_average_sqm: float
    comparable_count: int
    confidence_score: float
    verdict: str  # "underpriced" | "overpriced" | "fair"
    verdict_pct: float
    rental_yield_estimate: float
    ai_commentary: str


# ── Analytics ─────────────────────────────────────────────────────────────────
class DashboardStats(BaseModel):
    total_leads: int
    hot_leads: int
    total_properties: int
    revenue_mtd: float
    leads_change_pct: float
    hot_leads_new_today: int
    properties_new_this_week: int
    revenue_change_pct: float


# ── Ads ───────────────────────────────────────────────────────────────────────
class AdGenerateRequest(BaseModel):
    property_id: int
    platforms: List[str]
    target_audience: str
    tone: str = "professional"


class AdGenerateResult(BaseModel):
    headline: str
    body_copy: str
    cta: str
    platforms: List[str]
    target_audience: str


# ── Investor ──────────────────────────────────────────────────────────────────
class ROIRequest(BaseModel):
    purchase_price_m: float
    annual_rent_m: float
    annual_appreciation_pct: float
    hold_years: int


class ROIResult(BaseModel):
    total_rental_income_m: float
    projected_property_value_m: float
    total_gain_m: float
    roi_pct: float
    gross_rental_yield_pct: float
    yearly_breakdown: List[dict]
