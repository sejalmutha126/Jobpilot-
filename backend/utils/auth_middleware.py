from flask import request, jsonify, current_app
import jwt
from functools import wraps

def token_required(f):

    @wraps(f)
    def wrapper(*args, **kwargs):

        # ✅ Allow preflight OPTIONS requests
        if request.method == "OPTIONS":
            return jsonify({}), 200

        auth_header = request.headers.get("Authorization")

        if not auth_header:
            return jsonify({"error": "Token missing"}), 401

        try:
            token = auth_header.split(" ")[1] if " " in auth_header else auth_header

            decoded = jwt.decode(
                token,
                current_app.config["JWT_SECRET"],
                algorithms=["HS256"]
            )

            request.user_id = decoded["user_id"]

        except Exception:
            return jsonify({"error": "Invalid or expired token"}), 401

        return f(*args, **kwargs)

    return wrapper
