# OncoCure Flask Framework

Open-source Python Flask backend reading from the shared `/data/` JSON repository (`treatments.json`, `papers.json`, `tools.json`, `config.json`).

## Quick Start

```bash
cd flask_app
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

## Contributing Data via GitHub

1. Fork the repository and open a Pull Request updating `data/treatments.json`, `data/papers.json`, or `data/tools.json`.
2. Or submit directly via `POST /api/treatments`, `POST /api/papers`, or `POST /api/tools`.
3. Questions or dataset submissions: **info.oncocure@gmail.com**
