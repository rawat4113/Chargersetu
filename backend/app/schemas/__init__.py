from pydantic import BaseModel, ConfigDict, Field

class ORMModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)

class PartnerCreate(BaseModel):
    organisation_name: str = Field(min_length=2, max_length=180)
    email: str = Field(min_length=5, max_length=180)
    mobile: str = ''
    partner_type: str = 'Company'
    revenue_share: float = Field(default=30, ge=0, le=100)
    whatsapp_numbers: list[str] = Field(default_factory=list)
    beneficiary_name: str = ''
    account_number: str = ''
    ifsc: str = ''
    pan: str = ''
    gstin: str = ''

class StationCreate(BaseModel):
    name: str
    address: str = ''
    city: str = ''
    state: str = ''
    postal_code: str = ''
    status: str = 'Active'
    documents: str = ''
    latitude: float = 0
    longitude: float = 0
    onsite_contact: str = ''
    emergency_contact: str = ''

class ChargerCreate(BaseModel):
    charger_id: str
    station_id: int
    power_kw: float = 7.4
    connector_count: int = 1
    model: str = 'ChargeSetu'
    manufacturer: str = 'Chargesetu'
    serial_number: str = ''
    firmware_version: str = 'Not available'
    roaming_available: bool = False

class OcppCommand(BaseModel):
    charger_id: str
    action: str
    payload: dict = Field(default_factory=dict)

class ChatMessage(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
