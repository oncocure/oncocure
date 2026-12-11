import json
import os
import uuid
from pathlib import Path
from flask import Flask, jsonify, render_template, request
from flask_cors import CORS
from pydantic import ValidationError
from schemas import PaperRecord, ToolRecord, TreatmentRecord

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"

app = Flask(__name__, template_folder="templates")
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
    treatments = read_json("treatments.json", [])
    papers = read_json("papers.json", [])
    tools = read_json("tools.json", [])
    config = read_json(
        "config.json",
        {
            "githubRepo": "oncocure/oncocure",
            "contactEmail": "info.oncocure@gmail.com",
            "license": "MIT",
        },
    )
    return render_template(
        "index.html",
        treatments=treatments,
        papers=papers,
        tools=tools,
        config=config,
    )


@app.route("/api/registry", methods=["GET"])
def get_registry():
    return jsonify(
        {
            "treatments": read_json("treatments.json", []),
            "papers": read_json("papers.json", []),
            "tools": read_json("tools.json", []),
            "config": read_json("config.json", {}),
        }
    )


@app.route("/api/treatments", methods=["POST"])
def create_treatment():
    body = request.get_json(silent=True) or {}
    body["id"] = f"trt-{uuid.uuid4().hex[:8]}"
    try:
        record = TreatmentRecord(**body).model_dump()
    except ValidationError as exc:
        return jsonify({"error": exc.errors()}), 400
    items = read_json("treatments.json", [])
    items.insert(0, record)
    write_json("treatments.json", items)
    return jsonify(record), 201


@app.route("/api/papers", methods=["POST"])
def create_paper():
    body = request.get_json(silent=True) or {}
    body["id"] = f"pap-{uuid.uuid4().hex[:8]}"
    try:
        record = PaperRecord(**body).model_dump()
    except ValidationError as exc:
        return jsonify({"error": exc.errors()}), 400
    items = read_json("papers.json", [])
    items.insert(0, record)
    write_json("papers.json", items)
    return jsonify(record), 201


@app.route("/api/tools", methods=["POST"])
def create_tool():
    body = request.get_json(silent=True) or {}
    body["id"] = f"tol-{uuid.uuid4().hex[:8]}"
    try:
        record = ToolRecord(**body).model_dump()
    except ValidationError as exc:
        return jsonify({"error": exc.errors()}), 400
    items = read_json("tools.json", [])
    items.insert(0, record)
    write_json("tools.json", items)
    return jsonify(record), 201


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "5000"))
    app.run(host="0.0.0.0", port=port, debug=True)
