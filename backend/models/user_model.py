from flask import current_app
from bson.objectid import ObjectId


def create_user(user_data):
    db = current_app.config["db"]
    return db.users.insert_one(user_data)


def find_user_by_email(email):
    db = current_app.config["db"]
    return db.users.find_one({"email": email})


def find_user_by_id(user_id):
    db = current_app.config["db"]
    return db.users.find_one({"_id": ObjectId(user_id)})


def find_user_by_verification_token(token):
    db = current_app.config["db"]
    return db.users.find_one({"verification_token": token})


def verify_user(user_id):
    db = current_app.config["db"]
    return db.users.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": {"verified": True}, "$unset": {"verification_token": ""}}
    )

def update_user_profile(user_id, data):
    db = current_app.config["db"]
    return db.users.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": data}
    )
