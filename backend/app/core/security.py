from fastapi import HTTPException, status

DEMO_ROLE_PERMISSIONS = {
    'Admin': {'*'},
    'Service Engg': {'chargers.manage', 'ocpp.operate', 'tickets.manage'},
}

def require_permission(permission: str, role: str = 'Admin') -> None:
    granted = DEMO_ROLE_PERMISSIONS.get(role, set())
    if '*' not in granted and permission not in granted:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail='Permission denied')
