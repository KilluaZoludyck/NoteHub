from flask import Blueprint, render_template, abort
from flask_login import login_required, current_user

from app.models import User, Note

admin_bp = Blueprint("admin", __name__)


@admin_bp.before_request
@login_required
def require_admin():
    if not current_user.is_admin:
        abort(403)


@admin_bp.route("/admin")
def dashboard():
    stats = {
        "users": User.query.count(),
        "notes": Note.query.count(),
        "public_notes": Note.query.filter_by(is_public=True).count(),
        "private_notes": Note.query.filter_by(is_public=False).count(),
    }
    return render_template("admin/dashboard.html", stats=stats)


@admin_bp.route("/admin/users")
def users():
    all_users = User.query.order_by(User.created_at.desc()).all()
    return render_template("admin/users.html", users=all_users)


@admin_bp.route("/admin/notes")
def all_notes():
    notes = Note.query.order_by(Note.updated_at.desc()).all()
    return render_template("admin/notes.html", notes=notes)