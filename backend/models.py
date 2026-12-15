from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship
from database import Base


class Usuario(Base):
    __tablename__ = "usuarios"
    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False)
    senha_hash = Column(String, nullable=False)
    perfil = Column(String, default="aluno")  # aluno ou responsavel

    confirmacoes = relationship("Confirmacao", back_populates="usuario")


# ENTIDADE 1
class Onibus(Base):
    __tablename__ = "onibus"
    id = Column(Integer, primary_key=True, index=True)
    placa = Column(String, nullable=False)
    motorista = Column(String, nullable=False)
    capacidade = Column(Integer, default=40)

    viagens = relationship("Viagem", back_populates="onibus")


# ENTIDADE 2 (pertence a um Onibus)
class Viagem(Base):
    __tablename__ = "viagens"
    id = Column(Integer, primary_key=True, index=True)
    data = Column(String, nullable=False)       # ex: 2026-12-15
    horario = Column(String, nullable=False)    # ex: 06:30
    sentido = Column(String, nullable=False)    # Ida ao IFRN / Volta para a cidade
    status = Column(String, default="Agendada")
    onibus_id = Column(Integer, ForeignKey("onibus.id"), nullable=False)

    onibus = relationship("Onibus", back_populates="viagens")
    confirmacoes = relationship("Confirmacao", back_populates="viagem",
                                cascade="all, delete-orphan")

    @property
    def onibus_placa(self):
        return self.onibus.placa if self.onibus else None

    @property
    def total_confirmados(self):
        return len(self.confirmacoes)


# ENTIDADE 3 (liga um Usuario a uma Viagem)
class Confirmacao(Base):
    __tablename__ = "confirmacoes"
    id = Column(Integer, primary_key=True, index=True)
    ponto_embarque = Column(String, nullable=False)
    status = Column(String, default="Confirmado")  # Confirmado ou Embarcou
    usuario_id = Column(Integer, ForeignKey("usuarios.id"), nullable=False)
    viagem_id = Column(Integer, ForeignKey("viagens.id"), nullable=False)

    usuario = relationship("Usuario", back_populates="confirmacoes")
    viagem = relationship("Viagem", back_populates="confirmacoes")

    @property
    def usuario_nome(self):
        return self.usuario.nome if self.usuario else None
