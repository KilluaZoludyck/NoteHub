from app import create_app
from app.extensions import db
from app.models import User

app = create_app()

with app.app_context():
    db.create_all()

    if not User.query.filter_by(email="anton@notehub.com").first():
        user = User(username="Антон Коробкин", email="anton@notehub.com")
        user.set_password("Password1!")
        db.session.add(user)
        db.session.commit()
        print("Тестовый пользователь создан.")
    else:
        print("Тестовый пользователь уже существует.")