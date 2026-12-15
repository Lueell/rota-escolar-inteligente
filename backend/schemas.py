from typing import List
from pydantic import BaseModel, ConfigDict


class UsuarioCreate(BaseModel):
    nome: str
    email: str
    senha: str
    perfil: str = "aluno"


class UsuarioOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    nome: str
    email: str
    perfil: str


class Token(BaseModel):
    access_token: str
    token_type: str


class OnibusCreate(BaseModel):
    placa: str
    motorista: str
    capacidade: int = 40


class OnibusOut(OnibusCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int


class ViagemCreate(BaseModel):
    data: str
    horario: str
    sentido: str
    status: str = "Agendada"
    onibus_id: int


class ViagemOut(ViagemCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    onibus_placa: str | None = None
    total_confirmados: int = 0


class ConfirmacaoCreate(BaseModel):
    viagem_id: int
    ponto_embarque: str
    status: str = "Confirmado"


class ConfirmacaoOut(ConfirmacaoCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    usuario_id: int
    usuario_nome: str | None = None


class ViagemDetalhe(ViagemOut):
    confirmacoes: List[ConfirmacaoOut] = []
