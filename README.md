# OncoCure — Open-Source Cancer Treatment & Research Registry (Flask)

OncoCure is an open-source Flask platform designed to make verified cancer treatment evidence, primary research papers, and AI/protein tools understandable to everyday people and open for clinical & scientific contribution.

## Run Locally with Flask

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

Then open `http://localhost:5000` (or set `PORT=3000 python app.py`).

## Repository Structure

- `app.py` — Flask web server and REST API
- `schemas.py` — Pydantic validation schemas for treatments, papers, and AI/protein tools
- `templates/index.html` — Main OncoCure Jinja2 template
- `static/` — Standalone CSS, JavaScript (`app.js`), and scientific images
- `data/` — JSON data store (`treatments.json`, `papers.json`, `tools.json`, `config.json`)

## Contributing via GitHub

1. Fork this repository and add verified entries to `data/treatments.json`, `data/papers.json`, or `data/tools.json` (or submit via the web interface).
2. Open a Pull Request with primary DOIs or official trial links.
3. Contact: **info.oncocure@gmail.com** · License: **MIT**
