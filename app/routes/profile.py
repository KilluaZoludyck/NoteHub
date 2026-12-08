from flask import (
    Blueprint,
    render_template,
    redirect,
    url_for,
    flash,
    abort
)
from flask_login import login_required, current_user

from app import db
from app.models import User, Note
from app.forms import ProfileForm

profile_bp = Blueprint("profile", __name__)


@profile_bp.route("/profile")
@login_required
def my_profile():
    """Открывает профиль текущего пользователя."""
    return redirect(
        url_for("profile.user_profile", user_id=current_user.id)
    )


@profile_bp.route("/profile/<int:user_id>")
@login_required
def user_profile(user_id):
    """Показывает профиль пользователя и его публичные заметки."""

    user = db.session.get(User, user_id)

    if user is None:
        abort(404)

    is_owner = current_user.id == user.id

    if is_owner or current_user.is_admin:
        notes = user.notes
    else:
        notes = Note.query.filter_by(
            author_id=user.id,
            is_public=True
        ).all()

    notes_count = len(user.notes)

    return render_template(
        "profile/view.html",
        profile_user=user,
        notes=notes,
        notes_count=notes_count,
        is_owner=is_owner
    )


@profile_bp.route("/profile/edit", methods=["GET", "POST"])
@login_required
def edit_profile():
    """Позволяет пользователю изменить имя и описание профиля."""

    form = ProfileForm(
        username=current_user.username,
        bio=current_user.bio
    )

    if form.validate_on_submit():
        existing_user = User.query.filter(
            User.username == form.username.data,
            User.id != current_user.id
        ).first()

        if existing_user:
            flash("Это имя пользователя уже занято.", "danger")
            return render_template(
                "profile/edit.html",
                form=form
            )

        current_user.username = form.username.data
        current_user.bio = form.bio.data

        db.session.commit()

        flash("Профиль обновлён.", "success")
        return redirect(
            url_for("profile.user_profile", user_id=current_user.id)
        )

    return render_template(
        "profile/edit.html",
        form=form
    )