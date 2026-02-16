from flask import Flask, send_from_directory
from flask_cors import CORS
from pymongo import MongoClient
from flask_mail import Mail
from flask import request
from config import Config
from routes.auth_routes import auth_bp
from routes.job_routes import job_bp
from routes.profile_routes import profile_bp
from utils.scheduler import start_scheduler
import os

# ==============================
# CREATE APP
# ==============================
app = Flask(__name__)

from flask_cors import CORS
CORS(app)

# 🔥 ADD THIS BLOCK
@app.before_request
def handle_options():
    if request.method == "OPTIONS":
        response = app.make_default_options_response()
        headers = response.headers

        headers["Access-Control-Allow-Origin"] = "http://localhost:3000"
        headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
        headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"

        return response




# ==============================
# FILE SIZE LIMIT (5MB)
# ==============================
app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024  # 5MB

# ==============================
# UPLOAD FOLDERS
# ==============================
UPLOAD_FOLDER = "uploads"
PHOTO_FOLDER = os.path.join(UPLOAD_FOLDER, "photos")
RESUME_FOLDER = os.path.join(UPLOAD_FOLDER, "resumes")

for folder in [UPLOAD_FOLDER, PHOTO_FOLDER, RESUME_FOLDER]:
    if not os.path.exists(folder):
        os.makedirs(folder)

app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER
app.config["PHOTO_FOLDER"] = PHOTO_FOLDER
app.config["RESUME_FOLDER"] = RESUME_FOLDER

# ==============================
# DATABASE CONFIG
# ==============================
client = MongoClient(Config.MONGO_URI)
db = client["jobpilot"]

app.config["db"] = db
app.config["JWT_SECRET"] = Config.JWT_SECRET

# ==============================
# EMAIL CONFIG (GMAIL SMTP)
# ==============================
app.config["MAIL_SERVER"] = "smtp.gmail.com"
app.config["MAIL_PORT"] = 587
app.config["MAIL_USE_TLS"] = True
app.config["MAIL_USERNAME"] = "sejalmutha126@gmail.com"
app.config["MAIL_PASSWORD"] = "YOUR_NEW_APP_PASSWORD_HERE"
app.config["MAIL_DEFAULT_SENDER"] = "sejalmutha126@gmail.com"

mail = Mail(app)

# ==============================
# REGISTER BLUEPRINTS
# ==============================
app.register_blueprint(auth_bp, url_prefix="/api/auth")
app.register_blueprint(job_bp, url_prefix="/api/jobs")
app.register_blueprint(profile_bp, url_prefix="/api/profile")

# ==============================
# START BACKGROUND SCHEDULER
# ==============================
start_scheduler(app)

# ==============================
# SERVE UPLOADED FILES
# ==============================
@app.route("/uploads/<path:filename>")
def uploaded_file(filename):
    return send_from_directory(UPLOAD_FOLDER, filename)

# ==============================
# HOME ROUTE
# ==============================
@app.route("/")
def home():
    return "JobPilot Backend Running"

# ==============================
# RUN APP
# ==============================
if __name__ == "__main__":
    app.run(debug=True)


# @app.after_request
# def after_request(response):
#     response.headers.add("Access-Control-Allow-Origin", "http://localhost:3000")
#     response.headers.add("Access-Control-Allow-Headers", "Content-Type,Authorization")
#     response.headers.add("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS")
#     return response

