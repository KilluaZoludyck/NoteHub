from flask import Flask, render_template

from config import Config
from app.extensions import db, migrate, login_manager


def create_app():
    app = Flask(
        __name__,
        static_url_path="/app/static",
        static_folder="static",
        template_folder="templates"
    )
    app.config.from_object(Config)

    db.init_app(app)
    migrate.init_app(app, db)
    login_manager.init_app(app)

    @login_manager.user_loader
    def load_user(user_id):
        from app.models import User
        return db.session.get(User, int(user_id))

    from app.routes.auth import auth_api
    from app.routes.notes import notes_api

    app.register_blueprint(auth_api, url_prefix="/api")
    app.register_blueprint(notes_api, url_prefix="/api")

    @app.get("/")
    @app.get("/index.html")
    def index():
        return render_template("index.html")

    @app.get("/home.html")
    def home():
        return render_template("home.html")

    @app.get("/login.html")
    def login_page():
        return render_template("login.html")

    @app.get("/register.html")
    def register_page():
        return render_template("register.html")

    @app.get("/notes.html")
    def notes_page():
        return render_template("notes.html")

    return app
