import re

from flask import Blueprint, jsonify, request
from flask_login import current_user, login_user, logout_user

from app.extensions import db
from app.models import User

auth_api = Blueprint("auth_api", __name__)

PASSWORD_RE = re.compile(
    r"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,16}$"
)


def json_data():
    return request.get_json(silent=True) or request.form.to_dict()


@auth_api.post("/register")
def register():
    data = json_data()

    username = (data.get("username") or data.get("name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    confirm = data.get("confirm_password") or data.get("repeat") or ""

    if not username or not email or not password:
        return jsonify({"error": "Заполните все поля."}), 400

    if "@" not in email or "." not in email:
        return jsonify({"error": "Введите корректный email."}), 400

    if password != confirm:
        return jsonify({"error": "Пароли не совпадают."}), 400

    if not PASSWORD_RE.match(password):
        return jsonify({
            "error": "Пароль должен быть от 8 до 16 символов и содержать заглавную и строчную буквы, цифру и спецсимвол."
        }), 400

    if User.query.filter(
        (User.username == username) | (User.email == email)
    ).first():
        return jsonify({"error": "Имя или email уже заняты."}), 409

    user = User(username=username, email=email)
    user.set_password(password)

    db.session.add(user)
    db.session.commit()

    return jsonify({"user": user.to_dict()}), 201


@auth_api.post("/login")
def login():
    data = json_data()

    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not email or not password:
        return jsonify({"error": "Заполните email и пароль."}), 400

    user = User.query.filter_by(email=email).first()

    if user is None or not user.check_password(password):
        return jsonify({"error": "Неверный адрес почты или пароль."}), 401

    login_user(user)
    return jsonify({"user": user.to_dict()})


@auth_api.post("/logout")
def logout():
    logout_user()
    return jsonify({"ok": True})


@auth_api.get("/me")
def me():
    if not current_user.is_authenticated:
        return jsonify({"error": "Не авторизован."}), 401

    return jsonify({"user": current_user.to_dict()})