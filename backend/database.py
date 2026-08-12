import sqlite3


def init_db():

    conn = sqlite3.connect("database.db")
    cursor = conn.cursor()

    # Users table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        password TEXT
    )
    """)

    # Old interviews table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS interviews(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        score REAL,
        feedback TEXT,
        interview_date TEXT
    )
    """)

    # New interview sessions table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS interview_sessions(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        username TEXT,
        job_description TEXT,
        overall_score REAL DEFAULT 0,
        created_at TEXT,
        status TEXT DEFAULT 'completed'
    )
    """)

    # Individual questions and answers
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS interview_answers(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_id INTEGER,
        question TEXT,
        answer TEXT,
        feedback TEXT,
        score REAL,
        FOREIGN KEY(session_id) REFERENCES interview_sessions(id)
    )
    """)

    conn.commit()
    conn.close()

    print("Database initialized successfully.")


if __name__ == "__main__":
    init_db()