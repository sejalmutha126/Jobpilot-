from flask import Blueprint, request, jsonify, current_app
from models.job_model import create_job, get_jobs, update_job, delete_job
from models.user_model import find_user_by_id
from utils.auth_middleware import token_required
from flask_mail import Message
from datetime import datetime, timedelta

job_bp = Blueprint("jobs", __name__)

# ==============================
# ADD JOB
# ==============================
@job_bp.route("/", methods=["POST"])
@token_required
def add_job():
    data = request.json

    job = {
        "user_id": request.user_id,
        "company": data["company"],
        "role": data["role"],
        "status": data["status"],
        "type": data.get("type", "applied"),
        "applied_date": data.get("applied_date", ""),
        "follow_up_date": data.get("follow_up_date", ""),
        "interview_date": data.get("interview_date", ""),
        "notes": data.get("notes", ""),
        "reminder_sent": False
    }

    create_job(job)
    return jsonify({"message": "Job added successfully"})


# ==============================
# FETCH JOBS
# ==============================
@job_bp.route("/", methods=["GET"])
@token_required
def fetch_jobs():
    jobs = get_jobs(request.user_id)

    for job in jobs:
        job["_id"] = str(job["_id"])

    return jsonify(jobs)


# ==============================
# UPDATE JOB
# ==============================
@job_bp.route("/<job_id>", methods=["PUT"])
@token_required
def edit_job(job_id):
    update_job(job_id, request.json)
    return jsonify({"message": "Job updated successfully"})


# ==============================
# DELETE JOB
# ==============================
@job_bp.route("/<job_id>", methods=["DELETE"])
@token_required
def remove_job(job_id):
    delete_job(job_id)
    return jsonify({"message": "Job deleted successfully"})


# ==============================
# CHECK REMINDERS
# ==============================
@job_bp.route("/check-reminders", methods=["GET"])
@token_required
def check_reminders():
    db = current_app.config["db"]
    mail = current_app.extensions.get("mail")

    tomorrow = (datetime.utcnow() + timedelta(days=1)).date()

    jobs = db.jobs.find({
        "user_id": request.user_id,
        "reminder_sent": False
    })

    user = find_user_by_id(request.user_id)
    if not user:
        return jsonify({"error": "User not found"}), 404

    user_email = user["email"]

    for job in jobs:
        should_send = False
        message_body = ""

        # Interview Reminder
        if job.get("interview_date"):
            try:
                interview_date = datetime.strptime(
                    job["interview_date"], "%Y-%m-%d"
                ).date()

                if interview_date == tomorrow:
                    should_send = True
                    message_body = f"""
Reminder from JobPilot 🚀

You have an interview tomorrow!

Company: {job['company']}
Role: {job['role']}
"""

            except:
                pass

        # Follow-up Reminder
        if job.get("follow_up_date"):
            try:
                follow_up_date = datetime.strptime(
                    job["follow_up_date"], "%Y-%m-%d"
                ).date()

                if follow_up_date == tomorrow:
                    should_send = True
                    message_body = f"""
Reminder from JobPilot 🚀

You have a follow-up scheduled tomorrow!

Company: {job['company']}
Role: {job['role']}
"""

            except:
                pass

        # Send Email
        if should_send:
            msg = Message(
                subject="JobPilot Reminder",
                recipients=[user_email],
                body=message_body
            )

            mail.send(msg)

            db.jobs.update_one(
                {"_id": job["_id"]},
                {"$set": {"reminder_sent": True}}
            )

    return jsonify({"message": "Reminder check completed"})
