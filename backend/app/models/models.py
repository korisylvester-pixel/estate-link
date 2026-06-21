from sqlalchemy import (
    Column, Integer, String, Float, Boolean, DateTime, Text,
    ForeignKey, Enum, JSON
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.core.database import Base


class LeadStatus(str, enum.Enum):
    hot = "hot"
    warm = "warm"
    cold = "cold"


class LeadType(str, enum.Enum):
    buyer = "buyer"
    renter = "renter"
    investor = "investor"
    commercial = "commercial"


class PropertyType(str, enum.Enum):
    apartment = "apartment"
    duplex = "duplex"
    land = "land"
    commercial = "commercial"
    penthouse = "penthouse"
    terrace = "terrace"


class PropertyListing(str, enum.Enum):
    for_sale = "for_sale"
    for_rent = "for_rent"


class CRMStage(str, enum.Enum):
    new_lead = "new_lead"
    qualified = "qualified"
    inspection = "inspection"
    offer_sent = "offer_sent"
    negotiation = "negotiation"
    closed_won = "closed_won"
    closed_lost = "closed_lost"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    full_name = Column(String(255), nullable=False)
    hashed_password = Column(String(255), nullable=False)
    agency_name = Column(String(255))
    phone = Column(String(50))
    whatsapp = Column(String(50))
    is_active = Column(Boolean, default=True)
    is_superuser = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    leads = relationship("Lead", back_populates="assigned_to")


class Lead(Base):
    __tablename__ = "leads"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(255), nullable=False)
    email = Column(String(255), index=True)
    phone = Column(String(50))
    whatsapp = Column(String(50))

    lead_type = Column(Enum(LeadType), default=LeadType.buyer)
    status = Column(Enum(LeadStatus), default=LeadStatus.cold)
    intent_score = Column(Integer, default=0)  # 0-100

    preferred_location = Column(String(255))
    budget_min = Column(Float)
    budget_max = Column(Float)
    property_type = Column(Enum(PropertyType))
    timeline_days = Column(Integer)  # 30, 60, 90, 90+

    source = Column(String(100))  # chatbot, social, ads, referral, website
    notes = Column(Text)
    tags = Column(JSON, default=list)

    crm_stage = Column(Enum(CRMStage), default=CRMStage.new_lead)
    assigned_to_id = Column(Integer, ForeignKey("users.id"))
    assigned_to = relationship("User", back_populates="leads")

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    interactions = relationship("LeadInteraction", back_populates="lead")
    crm_deals = relationship("CRMDeal", back_populates="lead")


class LeadInteraction(Base):
    __tablename__ = "lead_interactions"

    id = Column(Integer, primary_key=True, index=True)
    lead_id = Column(Integer, ForeignKey("leads.id"), nullable=False)
    interaction_type = Column(String(50))  # chat, call, email, whatsapp, sms
    direction = Column(String(10))  # inbound, outbound
    content = Column(Text)
    metadata_ = Column("metadata", JSON, default=dict)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    lead = relationship("Lead", back_populates="interactions")


class Property(Base):
    __tablename__ = "properties"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text)
    property_type = Column(Enum(PropertyType), nullable=False)
    listing_type = Column(Enum(PropertyListing), nullable=False)

    price = Column(Float, nullable=False)
    price_negotiable = Column(Boolean, default=True)

    location = Column(String(255), nullable=False)
    address = Column(Text)
    area = Column(String(100))  # Lekki, VI, Ikoyi, etc.
    latitude = Column(Float)
    longitude = Column(Float)

    bedrooms = Column(Integer)
    bathrooms = Column(Integer)
    size_sqm = Column(Float)
    year_built = Column(Integer)

    amenities = Column(JSON, default=list)
    images = Column(JSON, default=list)

    is_featured = Column(Boolean, default=False)
    is_active = Column(Boolean, default=True)
    views = Column(Integer, default=0)
    inquiries = Column(Integer, default=0)

    ai_valuation = Column(Float)
    rental_yield = Column(Float)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class CRMDeal(Base):
    __tablename__ = "crm_deals"

    id = Column(Integer, primary_key=True, index=True)
    lead_id = Column(Integer, ForeignKey("leads.id"), nullable=False)
    property_id = Column(Integer, ForeignKey("properties.id"))
    stage = Column(Enum(CRMStage), default=CRMStage.new_lead)
    deal_value = Column(Float)
    notes = Column(Text)
    expected_close_date = Column(DateTime(timezone=True))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    lead = relationship("Lead", back_populates="crm_deals")
    property = relationship("Property")


class ChatSession(Base):
    __tablename__ = "chat_sessions"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String(100), unique=True, index=True)
    lead_id = Column(Integer, ForeignKey("leads.id"), nullable=True)
    channel = Column(String(50), default="web")  # web, whatsapp, sms
    messages = Column(JSON, default=list)
    lead_captured = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class SocialPost(Base):
    __tablename__ = "social_posts"

    id = Column(Integer, primary_key=True, index=True)
    platform = Column(String(50))
    author = Column(String(255))
    content = Column(Text)
    url = Column(String(500))
    intent_score = Column(Float)
    keywords_matched = Column(JSON, default=list)
    status = Column(String(50), default="pending")  # pending, added, ignored
    lead_id = Column(Integer, ForeignKey("leads.id"), nullable=True)
    detected_at = Column(DateTime(timezone=True), server_default=func.now())


class AdCampaign(Base):
    __tablename__ = "ad_campaigns"

    id = Column(Integer, primary_key=True, index=True)
    property_id = Column(Integer, ForeignKey("properties.id"))
    headline = Column(String(255))
    body_copy = Column(Text)
    platforms = Column(JSON, default=list)
    target_audience = Column(String(255))
    tone = Column(String(100))
    status = Column(String(50), default="draft")  # draft, published, paused
    impressions = Column(Integer, default=0)
    clicks = Column(Integer, default=0)
    leads_generated = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    property = relationship("Property")


class VoiceCall(Base):
    __tablename__ = "voice_calls"

    id = Column(Integer, primary_key=True, index=True)
    lead_id = Column(Integer, ForeignKey("leads.id"))
    phone_number = Column(String(50))
    status = Column(String(50))  # initiated, completed, no_answer, failed
    duration_seconds = Column(Integer)
    outcome = Column(String(100))  # qualified, warm, cold, forwarded
    transcript = Column(Text)
    recording_url = Column(String(500))
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    lead = relationship("Lead")
