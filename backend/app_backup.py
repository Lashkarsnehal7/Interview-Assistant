from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import PyPDF2
import requests
import os

load_dotenv()

app = Flask(__name__)
CORS(app)

OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")


def extract_text_from_pdf(pdf_file):

    reader = PyPDF2.PdfReader(pdf_file)

    text = ""

    for page in reader.pages:

        extracted = page.extract_text()

        if extracted:
            text += extracted

    return text


@app.route('/upload', methods=['POST'])
def upload_resume():

    file = request.files['resume']

    resume_text = extract_text_from_pdf(file)

    prompt = f"""
    Read this resume carefully.

    Generate:
    1. Professional Summary
    2. Important Skills
    3. 5 Interview Questions

    Resume:
    {resume_text}
    """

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

        }

    )

    data = response.json()

    ai_response = data['choices'][0]['message']['content']

    return jsonify({

        "summary": ai_response

    })


@app.route('/evaluate', methods=['POST'])
def evaluate_answer():

    data = request.json

    question = data['question']

    answer = data['answer']

    prompt = f"""
    You are an interview evaluator.

    Interview Question:
    {question}

    Candidate Answer:
    {answer}

    Give:
    1. Score out of 10
    2. Short feedback
    """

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

        }

    )

    data = response.json()

    feedback = data['choices'][0]['message']['content']

    return jsonify({
        "feedback": feedback
    })


if __name__ == "__main__":
    app.run(debug=True)