from datetime import datetime, timezone
import json
import os
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen
import uuid
from flask import Flask, Response, jsonify, render_template, request
from flask_cors import CORS
from pydantic import ValidationError
from schemas import (
    PaperRecord,
    ToolRecord,
    TreatmentRecord,
    normalize_github_slug,
)

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"

DEFAULT_CONFIG = {
    "githubRepo": "oncocure/oncocure",
    "contactEmail": "info.oncocure@gmail.com",
    "license": "MIT",
    "motto": "The latest cancer treatments, explained for everyone and open to clinical science.",
}

app = Flask(__name__, template_folder="templates", static_folder="static")
CORS(app)


def read_json(filename: str, default):
    path = DATA_DIR / filename
    if not path.exists():
        return default
    with open(path, "r", encoding="utf-8") as handle:
        return json.load(handle)


def write_json(filename: str, payload) -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    path = DATA_DIR / filename
    with open(path, "w", encoding="utf-8") as handle:
        json.dump(payload, handle, indent=2, ensure_ascii=False)
        handle.write("\n")


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/registry", methods=["GET"])
def get_registry():
    return jsonify(
        {
            "treatments": read_json("treatments.json", []),
            "papers": read_json("papers.json", []),
            "tools": read_json("tools.json", []),
            "config": read_json("config.json", DEFAULT_CONFIG),
        }
    )


@app.route("/api/treatments", methods=["POST"])
def create_treatment():
    body = request.get_json(silent=True) or {}
    body["id"] = f"trt-{uuid.uuid4().hex[:8]}"
    try:
        record = TreatmentRecord(**body).model_dump()
    except ValidationError as exc:
        return jsonify({"error": "Validation failed", "details": exc.errors()}), 400
    items = read_json("treatments.json", [])
    items.insert(0, record)
    write_json("treatments.json", items)
    return jsonify(record), 201


@app.route("/api/treatments/<item_id>", methods=["DELETE"])
def delete_treatment(item_id: str):
    items = read_json("treatments.json", [])
    remaining = [item for item in items if item.get("id") != item_id]
    if len(remaining) == len(items):
        return jsonify({"error": "Treatment record not found."}), 404
    write_json("treatments.json", remaining)
    return jsonify({"deleted": item_id})


@app.route("/api/papers", methods=["POST"])
def create_paper():
    body = request.get_json(silent=True) or {}
    body["id"] = f"pap-{uuid.uuid4().hex[:8]}"
    try:
        record = PaperRecord(**body).model_dump()
    except ValidationError as exc:
        return jsonify({"error": "Validation failed", "details": exc.errors()}), 400
    items = read_json("papers.json", [])
    items.insert(0, record)
    write_json("papers.json", items)
    return jsonify(record), 201


@app.route("/api/papers/<item_id>", methods=["DELETE"])
def delete_paper(item_id: str):
    items = read_json("papers.json", [])
    remaining = [item for item in items if item.get("id") != item_id]
    if len(remaining) == len(items):
        return jsonify({"error": "Paper record not found."}), 404
    write_json("papers.json", remaining)
    return jsonify({"deleted": item_id})


@app.route("/api/tools", methods=["POST"])
def create_tool():
    body = request.get_json(silent=True) or {}
    body["id"] = f"tol-{uuid.uuid4().hex[:8]}"
    try:
        record = ToolRecord(**body).model_dump()
    except ValidationError as exc:
        return jsonify({"error": "Validation failed", "details": exc.errors()}), 400
    items = read_json("tools.json", [])
    items.insert(0, record)
    write_json("tools.json", items)
    return jsonify(record), 201


@app.route("/api/tools/<item_id>", methods=["DELETE"])
def delete_tool(item_id: str):
    items = read_json("tools.json", [])
    remaining = [item for item in items if item.get("id") != item_id]
    if len(remaining) == len(items):
        return jsonify({"error": "Tool record not found."}), 404
    write_json("tools.json", remaining)
    return jsonify({"deleted": item_id})


@app.route("/api/config", methods=["PATCH"])
def update_config():
    current = read_json("config.json", DEFAULT_CONFIG)
    body = request.get_json(silent=True) or {}
    slug = normalize_github_slug(str(body.get("githubRepo", "")))
    if not slug:
        return (
            jsonify(
                {
                    "error": "Enter a valid GitHub repository as owner/repo or https://github.com/owner/repo."
                }
            ),
            400,
        )
    updated = {**current, "githubRepo": slug}
    write_json("config.json", updated)
    return jsonify(updated)


@app.route("/api/github/stats", methods=["GET"])
def github_stats():
    config = read_json("config.json", DEFAULT_CONFIG)
    raw_repo = request.args.get("repo") or config.get("githubRepo", "oncocure/oncocure")
    slug = normalize_github_slug(raw_repo)
    if not slug:
        return jsonify({"error": "Invalid GitHub repository slug."}), 400

    html_url = f"https://github.com/{slug}"
    req = Request(
        f"https://api.github.com/repos/{slug}",
        headers={
            "Accept": "application/vnd.github+json",
            "User-Agent": "OncoCure-Registry",
        },
    )
    try:
        with urlopen(req, timeout=3.5) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            return jsonify(
                {
                    "connected": True,
                    "repo": slug,
                    "stars": data.get("stargazers_count", 0),
                    "forks": data.get("forks_count", 0),
                    "openIssues": data.get("open_issues_count", 0),
                    "htmlUrl": data.get("html_url", html_url),
                    "description": data.get("description"),
                }
            )
    except HTTPError as err:
        msg = (
            "Repository not yet published on GitHub. Push your repo to enable live stars."
            if err.code == 404
            else f"GitHub API returned status {err.code}."
        )
        return jsonify(
            {
                "connected": False,
                "repo": slug,
                "stars": None,
                "forks": None,
                "openIssues": None,
                "htmlUrl": html_url,
                "description": None,
                "message": msg,
            }
        )
    except (URLError, TimeoutError):
        return jsonify(
            {
                "connected": False,
                "repo": slug,
                "stars": None,
                "forks": None,
                "openIssues": None,
                "htmlUrl": html_url,
                "description": None,
                "message": "Live GitHub lookup unavailable in current environment; repository link ready.",
            }
        )


@app.route("/api/flask-bundle", methods=["GET"])
def flask_bundle():
    candidates = [
        ("app.py", "python"),
        ("schemas.py", "python"),
        ("requirements.txt", "text"),
        ("templates/index.html", "html"),
        ("README.md", "markdown"),
    ]
    files = []
    for rel, lang in candidates:
        target = BASE_DIR / rel
        if target.exists():
            files.append(
                {
                    "path": rel,
                    "language": lang,
                    "content": target.read_text(encoding="utf-8"),
                }
            )
    return jsonify({"root": str(BASE_DIR), "files": files})


@app.route("/api/export/github-json", methods=["GET"])
def export_github_json():
    payload = {
        "exported_at": datetime.now(timezone.utc).isoformat(),
        "config": read_json("config.json", DEFAULT_CONFIG),
        "data": {
            "treatments": read_json("treatments.json", []),
            "papers": read_json("papers.json", []),
            "tools": read_json("tools.json", []),
        },
    }
    return Response(
        json.dumps(payload, indent=2, ensure_ascii=False) + "\n",
        mimetype="application/json",
        headers={
            "Content-Disposition": 'attachment; filename="oncocure-data-bundle.json"'
        },
    )


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "5000"))
    app.run(host="0.0.0.0", port=port, debug=True)
