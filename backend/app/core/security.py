from fastapi import Depends, HTTPException

from ..api.v1.auth import session_context
from ..models.auth import UserAccount


async def require_authenticated(context: dict = Depends(session_context)) -> UserAccount:
    return context['user']


async def require_admin(user: UserAccount = Depends(require_authenticated)) -> UserAccount:
    if user.role != 'admin':
        raise HTTPException(status_code=403, detail='Administrator access is required.')
    return user
