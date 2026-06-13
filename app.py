from flask import Flask, render_template, request, jsonify
from pathlib import Path
import json
import datetime
import uuid

app = Flask(__name__)

DATA_DIR = Path("data")
NOTES_FILE = DATA_DIR / "notes.json"
DATA_DIR.mkdir(exist_ok=True)

if not NOTES_FILE.exists():
    NOTES_FILE.write_text("[]", encoding="utf-8")


def load_notes():
    try:
        return json.loads(NOTES_FILE.read_text(encoding="utf-8"))
    except json.JSONDecodeError:
        return []


def save_notes(notes):
    NOTES_FILE.write_text(
        json.dumps(notes, ensure_ascii=False, indent=2),
        encoding="utf-8"
    )


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/stats")
def stats():
    return jsonify({
        "projects": 7,
        "tasks_done": 128,
        "uptime": "99.98%",
        "clients": 14
    })


@app.route("/api/notes", methods=["GET", "POST"])
def notes():
    if request.method == "GET":
        return jsonify(load_notes())

    payload = request.get_json(silent=True) or {}
    title = (payload.get("title") or "").strip()
    text = (payload.get("text") or "").strip()

    if not title or not text:
        return jsonify({"error": "Нужно заполнить заголовок и текст"}), 400

    notes_list = load_notes()
    new_note = {
        "id": str(uuid.uuid4()),
        "title": title,
        "text": text,
        "created_at": datetime.datetime.now().strftime("%d.%m.%Y %H:%M")
    }
    notes_list.insert(0, new_note)
    save_notes(notes_list)

    return jsonify(new_note), 201


@app.route("/api/notes/<note_id>", methods=["DELETE"])
def delete_note(note_id):
    notes_list = load_notes()
    updated = [note for note in notes_list if note["id"] != note_id]

    if len(updated) == len(notes_list):
        return jsonify({"error": "Заметка не найдена"}), 404

    save_notes(updated)
    return jsonify({"status": "deleted"})


@app.route("/api/contact", methods=["POST"])
def contact():
    payload = request.get_json(silent=True) or {}
    name = (payload.get("name") or "").strip()
    email = (payload.get("email") or "").strip()
    message = (payload.get("message") or "").strip()

    if not name or not email or not message:
        return jsonify({"error": "Заполни все поля"}), 400

    return jsonify({
        "status": "ok",
        "message": f"Спасибо, {name}! Сообщение принято."
    })


if __name__ == "__main__":
    app.run(debug=True)
