import os
from datetime import datetime, timedelta, timezone

import bcrypt
import jwt
from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from database import get_db
import models

SECRET_KEY = os.getenv("SECRET_KEY", "troque-essa-chave-no-render")
ALGORITMO = "HS256"
oauth2 = OAuth2PasswordBearer(tokenUrl="/login")


def gerar_hash(senha: str) -> str:
    return bcrypt.hashpw(senha.encode(), bcrypt.gensalt()).decode()


def verificar_senha(senha: str, senha_hash: str) -> bool:
    return bcrypt.checkpw(senha.encode(), senha_hash.encode())


def criar_token(email: str) -> str:
    expira = datetime.now(timezone.utc) + timedelta(hours=8)
    return jwt.encode({"sub": email, "exp": expira}, SECRET_KEY, algorithm=ALGORITMO)


# Usada nas rotas protegidas: sem token valido -> 401
def usuario_logado(token: str = Depends(oauth2), db: Session = Depends(get_db)):
    erro = HTTPException(status_code=401, detail="Token invalido ou ausente")
    try:
        dados = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITMO])
        email = dados.get("sub")
    except jwt.PyJWTError:
        raise erro
    usuario = db.query(models.Usuario).filter(models.Usuario.email == email).first()
    if usuario is None:
        raise erro
    return usuario
