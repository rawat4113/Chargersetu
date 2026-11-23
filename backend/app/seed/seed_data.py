from datetime import datetime, timedelta, timezone
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from ..models import (Charger, ChargingSession, Connector, DriverWallet, MaintenanceTicket, Partner, Role, Station, Tariff, WhatsAppTemplate)
from ..models.commerce import WhatsAppTemplate as Template

TEMPLATES = ['alert_charger_back_online','alert_charger_fault','alert_charger_fault_resolved','alert_charger_offline','alert_customer_request','alert_session_ended','alert_session_started','alert_ticket_update','charger_back_online_alert','charger_fault_notification','charger_fault_resolved','charger_offline_notification','charging_session_alert_admin','ev_login_otp','message_from_savekar_cms']
DRIVERS = ['Amit Sahlot','sunilm','Dr','Gurukrupa Industries','A Milano','Sonu Agarwal','K B','Sahil Goyal','jayveersinhsisodiya27','Mohit Nigam','Rohu','Patel','mandeep Shah','Dr Sanjaykumar Pandya']

async def seed_database(db: AsyncSession) -> None:
    existing = await db.scalar(select(func.count()).select_from(Station))
    if existing:
        return
    mahed = Station(name='Mahed Corporation Station', address='Sector 23, Gandhinagar, Gujarat 382010', city='Gandhinagar', postal_code='382010', latitude=23.22760, longitude=72.64780, onsite_contact='+919904940009', emergency_contact='+919904940009', status='Active')
    fern = Station(name='The Fern Residency', address='The Fern Residency, Panchmahal, Gujarat', city='Panchmahal', latitude=22.779, longitude=73.614, onsite_contact='+919898151677', emergency_contact='+919898151677', status='Active')
    db.add_all([mahed, fern]); await db.flush()
    c1 = Charger(charger_id='chargersetu-01', station_id=mahed.id, status='Offline', power_kw=7.4, connector_count=1, model='ChargeSetu', serial_number='VM003938260000', last_seen='1d ago', total_energy_kwh=13.001)
    c2 = Charger(charger_id='chargersetu-DC-120', station_id=fern.id, status='Online', power_kw=120, connector_count=2, model='Compact DC 120D', serial_number='VM003938260001', last_seen='Just now', total_energy_kwh=3756.367, roaming_available=True)
    db.add_all([c1,c2]); await db.flush()
    db.add_all([Connector(charger_id=c1.charger_id, connector_no=1, connector_type='Type 2', current_type='AC', max_power_kw=7.4, status='Offline'), Connector(charger_id=c2.charger_id, connector_no=1, connector_type='CCS2', current_type='DC', max_power_kw=120), Connector(charger_id=c2.charger_id, connector_no=2, connector_type='CCS2', current_type='DC', max_power_kw=120)])
    db.add(Tariff(name='Fast charging', selling_price=29.5, base_rate=15, electricity_rate=10, gst_percent=18, charger_count=1))
    now = datetime(2026,11,22,18,42,tzinfo=timezone.utc)
    known = [
        ('1795348492', 'chargersetu-DC-120', fern.id, '+919876543210', 24.6, 743.60, 'Completed', 'Local'),
        ('1795348373', 'chargersetu-DC-120', fern.id, '+919898151677', 0, 0, 'Remote Start Failed', 'Remote start rejected'),
        ('1795347442', 'chargersetu-DC-120', fern.id, '+919904940009', 16.2, 500, 'Completed', 'EVDisconnected'),
    ]
    amount_each = (105051.14 - sum(x[5] for x in known)) / 195
    energy_each = (3812.3 - sum(x[4] for x in known)) / 195
    sessions = []
    for i in range(198):
        if i < len(known):
            sid, charger, station, mobile, energy, amount, status, reason = known[i]
        else:
            sid = str(1795346000 - (i-3)*137)
            charger, station = ('chargersetu-01', mahed.id) if i % 19 == 0 else ('chargersetu-DC-120', fern.id)
            mobile = f'+9198{76543210 + i:08d}'[-13:]
            energy, amount, status, reason = energy_each, amount_each, 'Completed', 'Local'
        sessions.append(ChargingSession(transaction_id=sid, charger_id=charger, station_id=station, mobile=mobile, session_type='UPI' if i % 2 else 'Wallet', roaming=(i % 11 == 0), started_at=(now-timedelta(minutes=i*27)).isoformat(), ended_at=(now-timedelta(minutes=i*27-32)).isoformat(), energy_kwh=energy, amount_inr=amount, soc_start=35+(i%22), soc_end=72+(i%19), peak_kw=46.1 if charger.endswith('120') else 6.8, end_reason=reason, status=status))
    db.add_all(sessions)
    for i, name in enumerate(DRIVERS):
        db.add(DriverWallet(driver_name=name, company='Gurukrupa Industries' if name == 'Gurukrupa Industries' else '—', balance=3761.96/26 if i < 26 else 0, added_total=79512.98/14, spent_total=75444.27/14, refunded_total=306.75/14, sessions_count=2+i*3))
    for i, name in enumerate(TEMPLATES):
        db.add(Template(name=name, category='AUTHENTICATION' if i == 13 else ('MARKETING' if i in (4,14) else 'UTILITY'), status=['Approved','Pending review','Submission failed','Not on Meta'][i%4], body_preview=f'{name.replace("_", " ")} — your ChargerSetu network update.', meta_note=['Not found on Meta','Invalid parameter · code 100','code 2388043'][i%3]))
    db.add(MaintenanceTicket(title='Fault: UnderVoltage on Test1', charger_id='—', priority='High', status='Resolved', assignee='—', updated_at='10/23/2026'))
    db.add(Role(name='Service Engg', permissions_json='["chargers.manage","ocpp.operate","tickets.manage"]'))
    await db.commit()
