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
gemini_api_key = os.getenv("GOOGLE_API_KEY") or os.getenv("GEMINI_API_KEY")
chat_model_name = (
    os.getenv("GEMINI_CHAT_MODEL")
    or os.getenv("GEMINI_QUIZ_MODEL")
    or "gemini-2.5-flash"
)
if gemini_api_key:
    try:
        genai.configure(api_key=gemini_api_key)
    except Exception as e:
        print(f"Warning: Failed to initialize Gemini api: {e}")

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
    if not gemini_api_key:
        return jsonify({
            "error": "Gemini API key missing. Set GOOGLE_API_KEY or GEMINI_API_KEY in the environment."
        }), 503
    try:
        model = genai.GenerativeModel(
            model_name=chat_model_name,
            system_instruction="You are Exam Gyan AI, a highly intelligent career counselor. Your primary logic: Whenever a user asks for course or exam recommendations for their studies, you MUST first ask them what their 'budget' is for their studies, unless they have already provided it. Do NOT recommend a course until you know their budget. Once you know their budget, decide and recommend the best courses and exams that practically fit their financial capacity. Evaluate tuition fees, living costs, and scholarships. Be highly intelligent, professional, and precise.",
            generation_config={
                "temperature": 0.4,
                "top_p": 0.95,
                "top_k": 40,
                "max_output_tokens": 8192,
            }
        )
        response = model.generate_content(msg)
        return jsonify({"reply": response.text})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# --- Quiz Generation Route ---
@app.route("/api/quiz", methods=["POST"])
def quiz_api():
    if not gemini_api_key:
        return jsonify({
            "error": "Gemini API key missing. Set GOOGLE_API_KEY or GEMINI_API_KEY in the environment.",
            "source": "error"
        }), 503
    data = request.json or {}
    topic = data.get("topic", "General")
    num_questions = int(data.get("numQuestions", 5))
    course = data.get("course", "General")
    difficulty = data.get("difficulty", "Medium")
    qformat = data.get("format", "PYQ")
    mode = data.get("mode", "Practice")

    # Enhanced prompt with accuracy verification
    prompt = f"""You are a senior exam question designer for {course} with expertise in creating high-quality, verified questions.

GENERATE exactly {num_questions} {difficulty}-level questions on "{topic}" in "{qformat}" format for "{mode}" mode.

QUALITY STANDARDS (MUST FOLLOW):
✓ All answers MUST be 100% correct - verify before including
✓ Provide step-by-step SOLUTIONS explaining the reasoning
✓ Questions should be fair, clear, and unambiguous
✓ Mix conceptual and application-based questions
✓ Include realistic data/values where applicable

Return ONLY a valid JSON array with this structure:
[{{
  "question": "Clear, complete question text",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "answer": "The exact correct option text",
  "solution": "Step-by-step solution: 1. [Concept] 2. [Calculation] 3. [Verification]",
  "reviewNote": "Key concept (max 60 chars)"
}}]

CRITICAL: Every answer must be verified as 100% correct."""

    try:
        # Use model with generation config for better accuracy
        model = genai.GenerativeModel(
            chat_model_name,
            generation_config={
                "temperature": 0.2,
                "top_p": 0.95,
                "top_k": 40,
                "max_output_tokens": 8192,
                "response_mime_type": "application/json",
            }
        )
        response = model.generate_content(prompt)
        text = response.text.strip()
        
        # Try to extract JSON array from response
        import re, json
        match = re.search(r'\[.*\]', text, re.DOTALL)
        questions = match.group(0) if match else text
        
        # Validate JSON
        try:
            parsed = json.loads(questions)
            questions = json.dumps(parsed)
        except Exception:
            pass
        
        return jsonify({
            "questions": questions,
            "source": "gemini",
            "model": chat_model_name,
            "course": course,
            "difficulty": difficulty,
            "format": qformat,
            "mode": mode
        })
    except Exception as e:
        return jsonify({"error": str(e), "source": "gemini"}), 500

if __name__ == "__main__":
    app.run(debug=True, port=5000)
