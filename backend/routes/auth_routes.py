from flask import Blueprint, request, jsonify, current_app
from models.user_model import create_user, find_user_by_email
from flask_bcrypt import Bcrypt
import jwt
import datetime

auth_bp = Blueprint("auth", __name__)
bcrypt = Bcrypt()

# REGISTER
@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.json

    # Basic validation
    if not data.get("name") or not data.get("email") or not data.get("password"):
        return jsonify({"error": "All fields are required"}), 400

    # Check if user already exists
    if find_user_by_email(data["email"]):
        return jsonify({"error": "User already exists"}), 400

    # Hash password
    hashed_pw = bcrypt.generate_password_hash(data["password"]).decode("utf-8")

    # Save user
    create_user({
        "name": data["name"],
        "email": data["email"],
        "password": hashed_pw
    })

    return jsonify({"message": "User registered successfully"}), 201


# LOGIN
@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.json

    if not data.get("email") or not data.get("password"):
        return jsonify({"error": "Email and password required"}), 400

    user = find_user_by_email(data["email"])

    if not user:
        return jsonify({"error": "Invalid credentials"}), 401

    if not bcrypt.check_password_hash(user["password"], data["password"]):
        return jsonify({"error": "Invalid credentials"}), 401

    # Create token with expiry
    token = jwt.encode({
        "user_id": str(user["_id"]),
        "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=24)
    },
    current_app.config["JWT_SECRET"],
    algorithm="HS256"
    )

    return jsonify({"token": token}), 200
