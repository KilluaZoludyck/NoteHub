from datetime import date

from flask import Blueprint, jsonify, request
from flask_login import current_user, login_required
from sqlalchemy import or_

from app.extensions import db
from app.models import Note

notes_api = Blueprint("notes_api", __name__)


def json_data():
    return request.get_json(silent=True) or request.form.to_dict()


def parse_deadline(value):
    if not value:
        return None

    try:
        return date.fromisoformat(value)
    except ValueError:
        return None


def get_owned_note(note_id):
    note = db.session.get(Note, note_id)

    if note is None:
        return None, (jsonify({"error": "Заметка не найдена."}), 404)

    if note.author_id != current_user.id:
        return None, (jsonify({"error": "Нет доступа."}), 403)

    return note, None


@notes_api.get("/notes")
@login_required
def list_notes():
    scope = request.args.get("scope", "my")
    q = (request.args.get("q") or "").strip().lower()
    category = request.args.get("category", "all")
    term = request.args.get("term", "all")

    query = Note.query

    if scope == "public":
        query = query.filter(Note.is_public.is_(True))
    else:
        query = query.filter(Note.author_id == current_user.id)

    if q:
        query = query.filter(Note.title.ilike(f"%{q}%"))

    if category == "none":
        query = query.filter(or_(Note.category.is_(None), Note.category == ""))
    elif category != "all":
        query = query.filter(Note.category == category)

    if term == "with":
        query = query.filter(Note.deadline.isnot(None))
    elif term == "without":
        query = query.filter(Note.deadline.is_(None))

    notes = query.order_by(Note.created_at.desc()).all()

    return jsonify({"notes": [note.to_dict() for note in notes]})


@notes_api.post("/notes")
@login_required
def create_note():
    data = json_data()

    title = (data.get("title") or "").strip()
    if not title:
        return jsonify({"error": "Заполните заголовок."}), 400

    note = Note(
        title=title,
        content=data.get("text") or "",
        html_content=data.get("html") or "",
        category=(data.get("category") or "").strip() or None,
        deadline=parse_deadline(data.get("deadline")),
        is_public=bool(data.get("pub", False)),
        author_id=current_user.id
    )

    db.session.add(note)
    db.session.commit()

    return jsonify({"note": note.to_dict()}), 201


@notes_api.get("/notes/<int:note_id>")
@login_required
def get_note(note_id):
    note = db.session.get(Note, note_id)

    if note is None:
        return jsonify({"error": "Заметка не найдена."}), 404

    if note.author_id != current_user.id and not note.is_public:
        return jsonify({"error": "Нет доступа."}), 403

    return jsonify({"note": note.to_dict()})


@notes_api.put("/notes/<int:note_id>")
@login_required
def update_note(note_id):
    note, error = get_owned_note(note_id)
    if error:
        return error

    data = json_data()

    title = (data.get("title") or "").strip()
    if not title:
        return jsonify({"error": "Заполните заголовок."}), 400

    note.title = title
    note.content = data.get("text") or ""
    note.html_content = data.get("html") or ""
    note.category = (data.get("category") or "").strip() or None
    note.deadline = parse_deadline(data.get("deadline"))
    note.is_public = bool(data.get("pub", False))

    db.session.commit()

    return jsonify({"note": note.to_dict()})


@notes_api.delete("/notes/<int:note_id>")
@login_required
def delete_note(note_id):
    note, error = get_owned_note(note_id)
    if error:
        return error

    db.session.delete(note)
    db.session.commit()

    return jsonify({"ok": True})