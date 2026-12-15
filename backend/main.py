from typing import Optional, List

from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

import models, schemas, auth
from database import engine, get_db, SessionLocal

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Rota Escolar Inteligente API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------- dados iniciais (para a apresentacao nao começar vazia) ----------
def criar_dados_iniciais():
    db = SessionLocal()
    if db.query(models.Onibus).count() == 0:
        b1 = models.Onibus(placa="ABC-1D23", motorista="Seu Raimundo", capacidade=40)
        b2 = models.Onibus(placa="XYZ-9K88", motorista="Seu Antonio", capacidade=32)
        db.add_all([b1, b2])
        db.commit()
        db.add_all([
            models.Viagem(data="2026-12-16", horario="06:30", sentido="Ida ao IFRN", onibus_id=b1.id),
            models.Viagem(data="2026-12-16", horario="12:30", sentido="Volta para a cidade", onibus_id=b1.id),
            models.Viagem(data="2026-12-17", horario="06:30", sentido="Ida ao IFRN", onibus_id=b2.id),
        ])
        db.commit()
    db.close()


criar_dados_iniciais()


def pegar_ou_404(db, modelo, id):
    item = db.query(modelo).filter(modelo.id == id).first()
    if item is None:
        raise HTTPException(status_code=404, detail="Nao encontrado")
    return item


@app.get("/")
def raiz():
    return {"mensagem": "API Rota Escolar Inteligente no ar. Veja /docs"}


# ======================= CADASTRO E LOGIN =======================
@app.post("/cadastro", response_model=schemas.UsuarioOut, status_code=201)
def cadastro(dados: schemas.UsuarioCreate, db: Session = Depends(get_db)):
    if db.query(models.Usuario).filter(models.Usuario.email == dados.email).first():
        raise HTTPException(status_code=400, detail="E-mail ja cadastrado")
    usuario = models.Usuario(
        nome=dados.nome,
        email=dados.email,
        senha_hash=auth.gerar_hash(dados.senha),
        perfil=dados.perfil,
    )
    db.add(usuario)
    db.commit()
    db.refresh(usuario)
    return usuario


# No /docs: usar o campo "username" para digitar o e-mail
@app.post("/login", response_model=schemas.Token)
def login(form: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    usuario = db.query(models.Usuario).filter(models.Usuario.email == form.username).first()
    if usuario is None or not auth.verificar_senha(form.password, usuario.senha_hash):
        raise HTTPException(status_code=401, detail="E-mail ou senha incorretos")
    return {"access_token": auth.criar_token(usuario.email), "token_type": "bearer"}


@app.get("/me", response_model=schemas.UsuarioOut)
def me(usuario=Depends(auth.usuario_logado)):
    return usuario


# ======================= ONIBUS =======================
@app.get("/onibus", response_model=List[schemas.OnibusOut])
def listar_onibus(db: Session = Depends(get_db)):
    return db.query(models.Onibus).all()


@app.get("/onibus/{id}", response_model=schemas.OnibusOut)
def buscar_onibus(id: int, db: Session = Depends(get_db)):
    return pegar_ou_404(db, models.Onibus, id)


@app.post("/onibus", response_model=schemas.OnibusOut, status_code=201)
def criar_onibus(dados: schemas.OnibusCreate, db: Session = Depends(get_db),
                 usuario=Depends(auth.usuario_logado)):
    onibus = models.Onibus(**dados.model_dump())
    db.add(onibus)
    db.commit()
    db.refresh(onibus)
    return onibus


@app.put("/onibus/{id}", response_model=schemas.OnibusOut)
def editar_onibus(id: int, dados: schemas.OnibusCreate, db: Session = Depends(get_db),
                  usuario=Depends(auth.usuario_logado)):
    onibus = pegar_ou_404(db, models.Onibus, id)
    for campo, valor in dados.model_dump().items():
        setattr(onibus, campo, valor)
    db.commit()
    db.refresh(onibus)
    return onibus


@app.delete("/onibus/{id}", status_code=204)
def excluir_onibus(id: int, db: Session = Depends(get_db),
                   usuario=Depends(auth.usuario_logado)):
    onibus = pegar_ou_404(db, models.Onibus, id)
    if onibus.viagens:
        raise HTTPException(status_code=400, detail="Onibus possui viagens, exclua as viagens antes")
    db.delete(onibus)
    db.commit()


# ======================= VIAGENS =======================
# filtros opcionais: /viagens?sentido=Ida ao IFRN&data=2026-12-16
@app.get("/viagens", response_model=List[schemas.ViagemOut])
def listar_viagens(sentido: Optional[str] = None, data: Optional[str] = None,
                   db: Session = Depends(get_db)):
    consulta = db.query(models.Viagem)
    if sentido:
        consulta = consulta.filter(models.Viagem.sentido == sentido)
    if data:
        consulta = consulta.filter(models.Viagem.data == data)
    return consulta.order_by(models.Viagem.data, models.Viagem.horario).all()


@app.get("/viagens/{id}", response_model=schemas.ViagemDetalhe)
def buscar_viagem(id: int, db: Session = Depends(get_db)):
    return pegar_ou_404(db, models.Viagem, id)


@app.post("/viagens", response_model=schemas.ViagemOut, status_code=201)
def criar_viagem(dados: schemas.ViagemCreate, db: Session = Depends(get_db),
                 usuario=Depends(auth.usuario_logado)):
    pegar_ou_404(db, models.Onibus, dados.onibus_id)
    viagem = models.Viagem(**dados.model_dump())
    db.add(viagem)
    db.commit()
    db.refresh(viagem)
    return viagem


@app.put("/viagens/{id}", response_model=schemas.ViagemOut)
def editar_viagem(id: int, dados: schemas.ViagemCreate, db: Session = Depends(get_db),
                  usuario=Depends(auth.usuario_logado)):
    viagem = pegar_ou_404(db, models.Viagem, id)
    pegar_ou_404(db, models.Onibus, dados.onibus_id)
    for campo, valor in dados.model_dump().items():
        setattr(viagem, campo, valor)
    db.commit()
    db.refresh(viagem)
    return viagem


@app.delete("/viagens/{id}", status_code=204)
def excluir_viagem(id: int, db: Session = Depends(get_db),
                   usuario=Depends(auth.usuario_logado)):
    viagem = pegar_ou_404(db, models.Viagem, id)
    db.delete(viagem)
    db.commit()


# ======================= CONFIRMACOES =======================
@app.get("/confirmacoes", response_model=List[schemas.ConfirmacaoOut])
def listar_confirmacoes(viagem_id: Optional[int] = None, db: Session = Depends(get_db)):
    consulta = db.query(models.Confirmacao)
    if viagem_id:
        consulta = consulta.filter(models.Confirmacao.viagem_id == viagem_id)
    return consulta.all()


@app.get("/confirmacoes/{id}", response_model=schemas.ConfirmacaoOut)
def buscar_confirmacao(id: int, db: Session = Depends(get_db)):
    return pegar_ou_404(db, models.Confirmacao, id)


@app.post("/confirmacoes", response_model=schemas.ConfirmacaoOut, status_code=201)
def criar_confirmacao(dados: schemas.ConfirmacaoCreate, db: Session = Depends(get_db),
                      usuario=Depends(auth.usuario_logado)):
    pegar_ou_404(db, models.Viagem, dados.viagem_id)
    ja_existe = db.query(models.Confirmacao).filter(
        models.Confirmacao.viagem_id == dados.viagem_id,
        models.Confirmacao.usuario_id == usuario.id).first()
    if ja_existe:
        raise HTTPException(status_code=400, detail="Voce ja confirmou essa viagem")
    conf = models.Confirmacao(**dados.model_dump(), usuario_id=usuario.id)
    db.add(conf)
    db.commit()
    db.refresh(conf)
    return conf


@app.put("/confirmacoes/{id}", response_model=schemas.ConfirmacaoOut)
def editar_confirmacao(id: int, dados: schemas.ConfirmacaoCreate, db: Session = Depends(get_db),
                       usuario=Depends(auth.usuario_logado)):
    conf = pegar_ou_404(db, models.Confirmacao, id)
    conf.ponto_embarque = dados.ponto_embarque
    conf.status = dados.status
    db.commit()
    db.refresh(conf)
    return conf


@app.delete("/confirmacoes/{id}", status_code=204)
def excluir_confirmacao(id: int, db: Session = Depends(get_db),
                        usuario=Depends(auth.usuario_logado)):
    conf = pegar_ou_404(db, models.Confirmacao, id)
    db.delete(conf)
    db.commit()


# ======================= PAINEL (extra: totais) =======================
@app.get("/painel")
def painel(db: Session = Depends(get_db)):
    return {
        "total_viagens": db.query(models.Viagem).count(),
        "total_onibus": db.query(models.Onibus).count(),
        "total_confirmacoes": db.query(models.Confirmacao).count(),
        "total_embarques": db.query(models.Confirmacao)
                            .filter(models.Confirmacao.status == "Embarcou").count(),
    }
