from flask import Flask, request, jsonify
import google.generativeai as genai
from dotenv import load_dotenv
import os
from flask_pymongo import PyMongo
from flask_bcrypt import Bcrypt
from flask_cors import CORS
from bson.objectid import ObjectId
import jwt
import datetime

load_dotenv()

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend integration

# Ensure Atlas URIs always include a database name for flask_pymongo.
raw_mongo_uri = os.getenv("MONGO_URI", "mongodb://localhost:27017/examgyan")
if raw_mongo_uri.startswith("mongodb+srv://") and ".net/?" in raw_mongo_uri:
    raw_mongo_uri = raw_mongo_uri.replace(".net/?", ".net/examgyan?")

# Config
app.config["MONGO_URI"] = raw_mongo_uri
app.config["SECRET_KEY"] = os.getenv("SECRET_KEY", "supersecretkey")

mongo = PyMongo(app)
bcrypt = Bcrypt(app)

# Gemini Config
genai.configure(
    api_key=os.getenv("GOOGLE_API_KEY")
)  # expects GOOGLE_API_KEY in env
model = genai.GenerativeModel("gemini-pro")
chat = model.start_chat(history=[
    {
        "role": "user",
        "parts": ["You are Exam Gyan AI. Help students with exams, eligibility, dates, and guidance."]
    }
])

# --- Auth Routes ---

@app.route("/api/register", methods=["POST"])
def register():
    data = request.json
    email = data.get("email")
    password = data.get("password")
    name = data.get("name")

    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400

    users = mongo.db.users
    existing_user = users.find_one({"email": email})

    if existing_user:
        return jsonify({"error": "User already exists"}), 400

    hashed_password = bcrypt.generate_password_hash(password).decode('utf-8')
    
    user_id = users.insert_one({
        "email": email,
        "password": hashed_password,
        "name": name,
        "created_at": datetime.datetime.utcnow()
    }).inserted_id

    return jsonify({"message": "User created successfully", "id": str(user_id)}), 201

@app.route("/api/login", methods=["POST"])
def login():
    data = request.json
    email = data.get("email")
    password = data.get("password")

    users = mongo.db.users
    user = users.find_one({"email": email})

    if user and bcrypt.check_password_hash(user["password"], password):
        token = jwt.encode({
            "user_id": str(user["_id"]),
            "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=24)
        }, app.config["SECRET_KEY"], algorithm="HS256")
        
        return jsonify({"token": token, "name": user.get("name"), "email": email}), 200
    
    return jsonify({"error": "Invalid credentials"}), 401

# --- Chat Route ---

@app.route("/chat", methods=["POST"])
def chat_api():
    msg = request.json.get("message")
    if not msg:
        return jsonify({"error": "Message required"}), 400
    try:
        response = chat.send_message(msg)
        return jsonify({"reply": response.text})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(debug=True, port=5000)
