from flask import Blueprint, request, jsonify, current_app
from utils.auth_middleware import token_required
from models.user_model import find_user_by_id, update_user_profile
from werkzeug.utils import secure_filename
import os
import uuid
import PyPDF2
import re

profile_bp = Blueprint("profile", __name__)

ALLOWED_PHOTO_EXTENSIONS = {"png", "jpg", "jpeg"}
ALLOWED_RESUME_EXTENSIONS = {"pdf"}


# =========================
# Helper: Allowed File
# =========================
def allowed_file(filename, allowed_extensions):
    return "." in filename and \
           filename.rsplit(".", 1)[1].lower() in allowed_extensions


# =========================
# GET PROFILE
# =========================
@profile_bp.route("/", methods=["GET"])
@token_required
def get_profile():
    user = find_user_by_id(request.user_id)

    if not user:
        return jsonify({"error": "User not found"}), 404

    user["_id"] = str(user["_id"])
    user.pop("password", None)

    return jsonify(user)


# =========================
# UPDATE PROFILE
# =========================
@profile_bp.route("/", methods=["PUT"])
@token_required
def update_profile():
    data = request.json
    update_user_profile(request.user_id, data)
    return jsonify({"message": "Profile updated"})


# =========================
# UPLOAD RESUME
# =========================
@profile_bp.route("/upload_resume", methods=["POST"])
@token_required
def upload_resume():
    if "resume" not in request.files:
        return jsonify({"error": "No file uploaded"}), 400

    file = request.files["resume"]

    if file.filename == "":
        return jsonify({"error": "No selected file"}), 400

    if not allowed_file(file.filename, ALLOWED_RESUME_EXTENSIONS):
        return jsonify({"error": "Only PDF allowed"}), 400

    unique_filename = f"{uuid.uuid4()}.pdf"
    upload_path = os.path.join(
        current_app.config["RESUME_FOLDER"],
        unique_filename
    )

    file.save(upload_path)

    update_user_profile(request.user_id, {
        "resume_path": f"uploads/resumes/{unique_filename}"
    })

    return jsonify({"message": "Resume uploaded successfully"})


# =========================
# UPLOAD PHOTO
# =========================
@profile_bp.route("/upload_photo", methods=["POST"])
@token_required
def upload_photo():
    if "photo" not in request.files:
        return jsonify({"error": "No file uploaded"}), 400

    file = request.files["photo"]

    if file.filename == "":
        return jsonify({"error": "No selected file"}), 400

    if not allowed_file(file.filename, ALLOWED_PHOTO_EXTENSIONS):
        return jsonify({"error": "Only JPG, PNG allowed"}), 400

    extension = file.filename.rsplit(".", 1)[1].lower()
    unique_filename = f"{uuid.uuid4()}.{extension}"

    upload_path = os.path.join(
        current_app.config["PHOTO_FOLDER"],
        unique_filename
    )

    file.save(upload_path)

    update_user_profile(request.user_id, {
        "photo_path": f"uploads/photos/{unique_filename}"
    })

    return jsonify({"message": "Photo uploaded successfully"})


# =========================
# RESUME ANALYZER
# =========================
@profile_bp.route("/analyze_resume", methods=["POST"])
@token_required
def analyze_resume():
    try:
        if "resume" not in request.files:
            return jsonify({"error": "Resume file required"}), 400

        file = request.files["resume"]

        if file.filename == "":
            return jsonify({"error": "No file selected"}), 400

        if not file.filename.lower().endswith(".pdf"):
            return jsonify({"error": "Only PDF allowed"}), 400

        job_description = request.form.get("job_description")

        if not job_description:
            return jsonify({"error": "Job description required"}), 400

        pdf_reader = PyPDF2.PdfReader(file)
        resume_text = ""

        for page in pdf_reader.pages:
            text = page.extract_text()
            if text:
                resume_text += text

        resume_text = resume_text.lower()
        job_description = job_description.lower()

        stopwords = {
            "the", "and", "with", "for", "that", "this", "from",
            "are", "was", "were", "has", "have", "had",
            "will", "shall", "can", "could", "would", "should",
            "a", "an", "in", "on", "at", "of", "to"
        }

        resume_words = [
            word for word in re.findall(r'\b\w+\b', resume_text)
            if word not in stopwords
        ]

        job_words = [
            word for word in re.findall(r'\b\w+\b', job_description)
            if word not in stopwords
        ]

        technical_keywords = {
            "python", "java", "react", "node", "flask",
            "mongodb", "mysql", "api", "docker",
            "aws", "machine", "learning", "sql",
            "javascript", "html", "css"
        }

        soft_skills = {
            "leadership", "communication", "teamwork",
            "problem", "solving", "management"
        }

        score = 0
        max_score = 0
        matched_keywords = []

        for word in job_words:
            weight = 1

            if word in technical_keywords:
                weight = 3
            elif word in soft_skills:
                weight = 2

            max_score += weight

            if word in resume_words:
                score += weight
                matched_keywords.append(word)

        match_percentage = (
            round((score / max_score) * 100, 2)
            if max_score > 0 else 0
        )

        missing_keywords = list(set(job_words) - set(resume_words))

        return jsonify({
            "match_percentage": match_percentage,
            "matched_keywords": list(set(matched_keywords)),
            "missing_keywords": missing_keywords[:15]
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500
