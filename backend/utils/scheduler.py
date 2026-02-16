from apscheduler.schedulers.background import BackgroundScheduler
from datetime import datetime, timedelta
from flask_mail import Message
from flask import current_app

def start_scheduler(app):

    scheduler = BackgroundScheduler()

    def send_daily_reminders():
        with app.app_context():

            db = current_app.config["db"]
            mail = current_app.extensions.get("mail")

            tomorrow = (datetime.utcnow() + timedelta(days=1)).date()

            jobs = db.jobs.find({
                "reminder_sent": False
            })

            for job in jobs:
                should_send = False
                message_body = ""

                if job.get("interview_date"):
                    try:
                        interview_date = datetime.strptime(
                            job["interview_date"], "%Y-%m-%d"
                        ).date()

                        if interview_date == tomorrow:
                            should_send = True
                            message_body = f"""
Reminder from JobPilot 🚀

Interview tomorrow!

Company: {job['company']}
Role: {job['role']}
"""
                    except:
                        pass

                if job.get("follow_up_date"):
                    try:
                        follow_up_date = datetime.strptime(
                            job["follow_up_date"], "%Y-%m-%d"
                        ).date()

                        if follow_up_date == tomorrow:
                            should_send = True
                            message_body = f"""
Reminder from JobPilot 🚀

Follow-up tomorrow!

Company: {job['company']}
Role: {job['role']}
"""
                    except:
                        pass

                if should_send:
                    user = db.users.find_one({"_id": job["user_id"]})
                    if user:
                        msg = Message(
                            subject="JobPilot Reminder",
                            recipients=[user["email"]],
                            body=message_body
                        )
                        mail.send(msg)

                        db.jobs.update_one(
                            {"_id": job["_id"]},
                            {"$set": {"reminder_sent": True}}
                        )

    # Run daily at 9:00 AM
    scheduler.add_job(
        send_daily_reminders,
        trigger="cron",
        hour=9,
        minute=0
    )

    scheduler.start()
