from flask import Blueprint, render_template

notes_bp = Blueprint("notes", __name__)


@notes_bp.route("/notes")
def notes_list():
    return render_template("notes/list.html")


@notes_bp.route("/notes/new")
def create_note():
    return render_template("notes/create.html")