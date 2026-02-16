from flask import current_app
from bson.objectid import ObjectId

def create_job(job_data):
    db = current_app.config["db"]
    return db.jobs.insert_one(job_data)

def get_jobs(user_id):
    db = current_app.config["db"]
    return list(db.jobs.find({"user_id": user_id}))

def update_job(job_id, data):
    db = current_app.config["db"]
    return db.jobs.update_one(
        {"_id": ObjectId(job_id)},
        {"$set": data}
    )

def delete_job(job_id):
    db = current_app.config["db"]
    return db.jobs.delete_one({"_id": ObjectId(job_id)})
