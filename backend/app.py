from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

import PyPDF2
import requests
import os
import sqlite3
import re

from datetime import datetime

from werkzeug.security import (
    generate_password_hash,
    check_password_hash
)


# ==========================================================
# CONFIGURATION
# ==========================================================

load_dotenv()

app = Flask(__name__)
CORS(app)

OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")

DATABASE = "database.db"


# ==========================================================
# DATABASE CONNECTION
# ==========================================================

def get_db():

    conn = sqlite3.connect(DATABASE)

    conn.row_factory = sqlite3.Row

    return conn


# ==========================================================
# INITIALIZE DATABASE
# ==========================================================

def init_database():

    conn = get_db()

    cursor = conn.cursor()

    # Users table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL
        )
    """)

    # Interview sessions
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS interview_sessions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            username TEXT NOT NULL,
            job_description TEXT NOT NULL,
            created_at TEXT NOT NULL,
            status TEXT DEFAULT 'in_progress',
            overall_score REAL DEFAULT 0,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
    """)

    # Interview answers
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS interview_answers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id INTEGER NOT NULL,
            question TEXT NOT NULL,
            answer TEXT NOT NULL,
            feedback TEXT,
            score REAL DEFAULT 0,
            FOREIGN KEY(session_id) REFERENCES interview_sessions(id)
        )
    """)

    conn.commit()

    conn.close()

    print("Database initialized successfully.")


# ==========================================================
# OPENROUTER HELPER
# ==========================================================

def call_ai(prompt):

    if not OPENROUTER_API_KEY:

        raise Exception(
            "OPENROUTER_API_KEY is missing. "
            "Please create a .env file in the backend folder."
        )

    response = requests.post(

        url="https://openrouter.ai/api/v1/chat/completions",

        headers={
            "Authorization": f"Bearer {OPENROUTER_API_KEY}",
            "Content-Type": "application/json"
        },

        json={
            "model": "deepseek/deepseek-chat",

            "messages": [
                {
                    "role": "user",
                    "content": prompt
                }
            ]
        },

        timeout=90
    )

    try:

        data = response.json()

    except Exception:

        raise Exception(
            f"AI service returned invalid response: {response.text}"
        )

    if response.status_code != 200:

        print("OpenRouter Error:", data)

        error_message = data.get(
            "error",
            {}
        )

        if isinstance(error_message, dict):

            error_message = error_message.get(
                "message",
                "OpenRouter request failed"
            )

        raise Exception(str(error_message))

    if "choices" not in data:

        print("OpenRouter Error:", data)

        raise Exception(
            "AI service did not return a valid response."
        )

    return data["choices"][0]["message"]["content"]


# ==========================================================
# SIGNUP
# ==========================================================

@app.route("/signup", methods=["POST"])
def signup():

    data = request.json or {}

    username = data.get("username")
    password = data.get("password")

    if not username or not password:

        return jsonify({
            "success": False,
            "message": "Username and password are required"
        }), 400

    username = username.strip()

    conn = get_db()

    cursor = conn.cursor()

    try:

        hashed_password = generate_password_hash(password)

        cursor.execute(
            """
            INSERT INTO users(username, password)
            VALUES (?, ?)
            """,
            (
                username,
                hashed_password
            )
        )

        conn.commit()

        return jsonify({
            "success": True,
            "message": "Account created successfully"
        })

    except sqlite3.IntegrityError:

        return jsonify({
            "success": False,
            "message": "Username already exists"
        }), 400

    finally:

        conn.close()


# ==========================================================
# LOGIN
# ==========================================================

@app.route("/login", methods=["POST"])
def login():

    data = request.json or {}

    username = data.get("username")
    password = data.get("password")

    if not username or not password:

        return jsonify({
            "success": False,
            "message": "Username and password are required"
        }), 400

    conn = get_db()

    cursor = conn.cursor()

    cursor.execute(
        """
        SELECT id, username, password
        FROM users
        WHERE username = ?
        """,
        (username,)
    )

    user = cursor.fetchone()

    conn.close()

    if user and check_password_hash(
        user["password"],
        password
    ):

        return jsonify({

            "success": True,

            "user_id": user["id"],

            "username": user["username"]

        })

    return jsonify({

        "success": False,

        "message": "Invalid username or password"

    }), 401


# ==========================================================
# PDF TEXT EXTRACTION
# ==========================================================

def extract_text_from_pdf(pdf_file):

    reader = PyPDF2.PdfReader(pdf_file)

    text = ""

    for page in reader.pages:

        extracted = page.extract_text()

        if extracted:

            text += extracted + "\n"

    return text


# ==========================================================
# RESUME UPLOAD
# ==========================================================

@app.route("/upload", methods=["POST"])
def upload_resume():

    if "resume" not in request.files:

        return jsonify({
            "success": False,
            "message": "No resume uploaded"
        }), 400

    file = request.files["resume"]

    if file.filename == "":

        return jsonify({
            "success": False,
            "message": "No file selected"
        }), 400

    if not file.filename.lower().endswith(".pdf"):

        return jsonify({
            "success": False,
            "message": "Only PDF resumes are supported"
        }), 400

    try:

        resume_text = extract_text_from_pdf(file)

    except Exception as e:

        print("PDF extraction error:", e)

        return jsonify({
            "success": False,
            "message": "Could not read the PDF file"
        }), 400

    if not resume_text.strip():

        return jsonify({
            "success": False,
            "message": "Could not extract text from resume"
        }), 400

    prompt = f"""
You are an expert HR recruiter.

Analyze ONLY the resume below.

IMPORTANT RULES:

- Use only information present in the resume.
- Do not invent projects, skills, experience or education.
- Mention the candidate's actual technologies and projects.
- Make the summary personalized.

Generate:

1. Professional Summary
2. Technical Skills
3. Education
4. Projects
5. Recommended Job Roles
6. Five Interview Questions based specifically on this resume

Resume:

{resume_text}
"""

    try:

        ai_response = call_ai(prompt)

        return jsonify({

            "success": True,

            "summary": ai_response

        })

    except Exception as e:

        print("Resume analysis error:", e)

        return jsonify({

            "success": False,

            "message": str(e)

        }), 500


# ==========================================================
# GET USER BY USERNAME
# ==========================================================

def get_user_by_username(username):

    conn = get_db()

    cursor = conn.cursor()

    cursor.execute(
        """
        SELECT id, username
        FROM users
        WHERE username = ?
        """,
        (username,)
    )

    user = cursor.fetchone()

    conn.close()

    return user


# ==========================================================
# CLEAN AI QUESTIONS
# ==========================================================

def clean_questions(ai_response):

    questions = []

    lines = ai_response.split("\n")

    for line in lines:

        line = line.strip()

        if not line:
            continue

        # Remove markdown bullets
        line = re.sub(
            r"^[-*•]\s*",
            "",
            line
        )

        # Remove numbering:
        # 1.
        # 1)
        # 10.
        # 10)
        line = re.sub(
            r"^\d+\s*[\.\)]\s*",
            "",
            line
        )

        line = line.strip()

        if line:

            questions.append(line)

    return questions[:10]


# ==========================================================
# GENERATE INTERVIEW QUESTIONS
# ==========================================================

@app.route("/generate-questions", methods=["POST"])
def generate_questions():

    data = request.json or {}

    job_description = data.get("jobDescription")
    resume_summary = data.get("resumeSummary", "")
    username = data.get("username")

    # ------------------------------------------------------
    # Validation
    # ------------------------------------------------------

    if not job_description or not job_description.strip():

        return jsonify({

            "success": False,

            "error": "Job description is required."

        }), 400

    # ------------------------------------------------------
    # Get username from request
    # ------------------------------------------------------

    if not username:

        return jsonify({

            "success": False,

            "error": "User session not found. Please login again."

        }), 401

    user = get_user_by_username(username)

    if not user:

        return jsonify({

            "success": False,

            "error": "User not found. Please login again."

        }), 401

    user_id = user["id"]

    # ------------------------------------------------------
    # AI Prompt
    # ------------------------------------------------------

    prompt = f"""
You are an expert technical interviewer.

Create a realistic mock interview for the candidate.

JOB DESCRIPTION:
{job_description}

CANDIDATE RESUME SUMMARY:
{resume_summary}

Generate EXACTLY 10 interview questions.

Requirements:

1. Questions must be directly relevant to the job description.
2. Include technical questions related to technologies and skills in the job description.
3. Include practical problem-solving questions.
4. Include scenario-based questions.
5. Include at least 2 behavioral questions.
6. Include questions that may relate to the candidate's resume when relevant.
7. Questions should be suitable for a fresher or entry-level candidate.
8. Use different difficulty levels.
9. Do not provide answers.
10. Do not provide explanations.
11. Return ONLY the 10 questions.
12. Do not add an introduction.
13. Do not add a conclusion.

Return exactly this format:

1. Question
2. Question
3. Question
4. Question
5. Question
6. Question
7. Question
8. Question
9. Question
10. Question
"""

    try:

        ai_response = call_ai(prompt)

        questions = clean_questions(ai_response)

        # --------------------------------------------------
        # Make sure exactly 10 questions were generated
        # --------------------------------------------------

        if len(questions) < 10:

            print(
                "AI returned fewer than 10 questions:",
                questions
            )

            return jsonify({

                "success": False,

                "error": (
                    f"AI generated only "
                    f"{len(questions)} questions. "
                    "Please try again."
                )

            }), 500

        questions = questions[:10]

        # --------------------------------------------------
        # Create interview session
        # --------------------------------------------------

        conn = get_db()

        cursor = conn.cursor()

        cursor.execute(
            """
            INSERT INTO interview_sessions
            (
                user_id,
                username,
                job_description,
                created_at,
                status,
                overall_score
            )
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (
                user_id,
                username,
                job_description,
                datetime.now().isoformat(),
                "in_progress",
                0
            )
        )

        session_id = cursor.lastrowid

        conn.commit()

        conn.close()

        print(
            f"Created interview session: {session_id}"
        )

        return jsonify({

            "success": True,

            "session_id": session_id,

            "questions": questions

        })

    except Exception as e:

        print(
            "Question generation error:",
            e
        )

        return jsonify({

            "success": False,

            "error": str(e)

        }), 500


# ==========================================================
# BACKWARD COMPATIBILITY
# ==========================================================
# This allows your older frontend code using
# /generate-interview to continue working.

@app.route("/generate-interview", methods=["POST"])
def generate_interview():

    data = request.json or {}

    # Convert old format to new format

    converted_data = {

        "jobDescription":
            data.get("job_description"),

        "resumeSummary":
            data.get("resume_summary", ""),

        "username":
            data.get("username")

    }

    # Temporarily replace request JSON

    request._cached_json = (
        converted_data,
        converted_data
    )

    return generate_questions()


# ==========================================================
# EVALUATE ANSWER
# ==========================================================

@app.route("/evaluate", methods=["POST"])
def evaluate_answer():

    data = request.json or {}

    question = data.get("question")
    answer = data.get("answer")
    session_id = data.get("session_id")

    if not question:

        return jsonify({

            "success": False,

            "message": "Question is required."

        }), 400

    if not answer or not answer.strip():

        return jsonify({

            "success": False,

            "message": "Please provide an answer."

        }), 400

    prompt = f"""
You are an expert technical interviewer.

Interview Question:
{question}

Candidate Answer:
{answer}

Evaluate the candidate's answer.

Consider:

- Technical correctness
- Relevance
- Clarity
- Communication
- Problem-solving ability
- Completeness

Return EXACTLY in this format:

Score: X/10

Feedback:
2-3 lines explaining what was good or bad.

Improvement:
Explain how the candidate could improve the answer.

Do not give an overall interview score.
Only evaluate this individual answer.
"""

    try:

        feedback = call_ai(prompt)

        # --------------------------------------------------
        # Extract score safely
        # --------------------------------------------------

        score = 0

        match = re.search(
            r"Score:\s*(\d+(?:\.\d+)?)\s*/\s*10",
            feedback,
            re.IGNORECASE
        )

        if match:

            score = float(match.group(1))

        # Keep score between 0 and 10

        score = max(
            0,
            min(
                10,
                score
            )
        )

        # --------------------------------------------------
        # Save answer to database
        # --------------------------------------------------

        if session_id:

            conn = get_db()

            cursor = conn.cursor()

            # Check session exists

            cursor.execute(
                """
                SELECT id
                FROM interview_sessions
                WHERE id = ?
                """,
                (session_id,)
            )

            session = cursor.fetchone()

            if session:

                cursor.execute(
                    """
                    INSERT INTO interview_answers
                    (
                        session_id,
                        question,
                        answer,
                        feedback,
                        score
                    )
                    VALUES (?, ?, ?, ?, ?)
                    """,
                    (
                        session_id,
                        question,
                        answer,
                        feedback,
                        score
                    )
                )

                conn.commit()

            conn.close()

        return jsonify({

            "success": True,

            "feedback": feedback,

            "score": score

        })

    except Exception as e:

        print(
            "Evaluation error:",
            e
        )

        return jsonify({

            "success": False,

            "message": str(e)

        }), 500


# ==========================================================
# COMPLETE INTERVIEW
# ==========================================================

@app.route("/complete-interview", methods=["POST"])
def complete_interview():

    data = request.json or {}

    session_id = data.get("session_id")

    if not session_id:

        return jsonify({

            "success": False,

            "message": "Session ID required."

        }), 400

    conn = get_db()

    cursor = conn.cursor()

    # ------------------------------------------------------
    # Get all answers
    # ------------------------------------------------------

    cursor.execute(
        """
        SELECT
            COUNT(*) AS total_answers,
            AVG(score) AS overall_score
        FROM interview_answers
        WHERE session_id = ?
        """,
        (session_id,)
    )

    result = cursor.fetchone()

    total_answers = result["total_answers"] or 0

    overall_score = result["overall_score"] or 0

    # ------------------------------------------------------
    # Interview must have answers
    # ------------------------------------------------------

    if total_answers == 0:

        conn.close()

        return jsonify({

            "success": False,

            "message": "No interview answers found."

        }), 400

    # ------------------------------------------------------
    # Update session
    # ------------------------------------------------------

    cursor.execute(
        """
        UPDATE interview_sessions
        SET
            overall_score = ?,
            status = 'completed'
        WHERE id = ?
        """,
        (
            overall_score,
            session_id
        )
    )

    conn.commit()

    conn.close()

    return jsonify({

        "success": True,

        "overall_score":
            round(
                float(overall_score),
                2
            ),

        "total_answers":
            total_answers

    })


# ==========================================================
# GET INTERVIEW HISTORY
# ==========================================================

@app.route(
    "/interviews/<int:user_id>",
    methods=["GET"]
)
def get_interviews(user_id):

    conn = get_db()

    cursor = conn.cursor()

    cursor.execute(
        """
        SELECT *
        FROM interview_sessions
        WHERE user_id = ?
        ORDER BY id DESC
        """,
        (user_id,)
    )

    interviews = cursor.fetchall()

    result = []

    for interview in interviews:

        cursor.execute(
            """
            SELECT *
            FROM interview_answers
            WHERE session_id = ?
            ORDER BY id ASC
            """,
            (interview["id"],)
        )

        answers = cursor.fetchall()

        result.append({

            "id": interview["id"],

            "job_description":
                interview["job_description"],

            "overall_score":
                interview["overall_score"],

            "created_at":
                interview["created_at"],

            "status":
                interview["status"],

            "answers": [

                {
                    "question":
                        answer["question"],

                    "answer":
                        answer["answer"],

                    "feedback":
                        answer["feedback"],

                    "score":
                        answer["score"]

                }

                for answer in answers

            ]

        })

    conn.close()

    return jsonify({

        "success": True,

        "interviews": result

    })


# ==========================================================
# GET SINGLE INTERVIEW
# ==========================================================

@app.route(
    "/interview/<int:session_id>",
    methods=["GET"]
)
def get_single_interview(session_id):

    conn = get_db()

    cursor = conn.cursor()

    cursor.execute(
        """
        SELECT *
        FROM interview_sessions
        WHERE id = ?
        """,
        (session_id,)
    )

    interview = cursor.fetchone()

    if not interview:

        conn.close()

        return jsonify({

            "success": False,

            "message": "Interview not found."

        }), 404

    cursor.execute(
        """
        SELECT *
        FROM interview_answers
        WHERE session_id = ?
        ORDER BY id ASC
        """,
        (session_id,)
    )

    answers = cursor.fetchall()

    conn.close()

    return jsonify({

        "success": True,

        "interview": {

            "id":
                interview["id"],

            "username":
                interview["username"],

            "job_description":
                interview["job_description"],

            "created_at":
                interview["created_at"],

            "status":
                interview["status"],

            "overall_score":
                interview["overall_score"],

            "answers": [

                {

                    "question":
                        answer["question"],

                    "answer":
                        answer["answer"],

                    "feedback":
                        answer["feedback"],

                    "score":
                        answer["score"]

                }

                for answer in answers

            ]

        }

    })


# ==========================================================
# HEALTH CHECK
# ==========================================================

@app.route("/health", methods=["GET"])
def health():

    return jsonify({

        "success": True,

        "message": "IntervueX AI backend is running."

    })


# ==========================================================
# START SERVER
# ==========================================================

if __name__ == "__main__":

    init_database()

    print("")
    print("==========================================")
    print("      INTERVUEX AI BACKEND")
    print("==========================================")
    print("Server: http://127.0.0.1:5000")
    print("Health: http://127.0.0.1:5000/health")
    print("==========================================")
    print("")

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )