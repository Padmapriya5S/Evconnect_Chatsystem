# chat-system


FastAPI + Socket.IO backend and React + TS frontend for a Discord‑like chat. Modular so it can be integrated into another app.


## Quick Start


### Backend
```bash
cd backend
python -m venv .venv && source .venv/bin/activate # (Windows: .venv\Scripts\activate)
pip install -r requirements.txt
uvicorn app:app --reload