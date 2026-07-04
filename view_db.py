import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "backend", "spam_detector.db")

def view_database():
    if not os.path.exists(DB_PATH):
        print(f"[-] Database file not found at {DB_PATH}")
        return

    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()

    print("\n" + "="*40)
    print("             USERS TABLE")
    print("="*40)
    try:
        cursor.execute("SELECT id, username FROM users")
        users = cursor.fetchall()
        if not users:
            print("No users registered yet.")
        else:
            for user in users:
                print(f"ID: {user['id']} | Username: {user['username']}")
    except sqlite3.OperationalError as e:
        print(f"Error: {e}")

    print("\n" + "="*40)
    print("         PREDICTIONS LOGS")
    print("="*40)
    try:
        cursor.execute("SELECT id, user_id, email_text, prediction, spam_probability, timestamp FROM predictions ORDER BY timestamp DESC")
        predictions = cursor.fetchall()
        if not predictions:
            print("No predictions logged yet.")
        else:
            for p in predictions:
                snippet = p['email_text'].replace('\n', ' ').strip()
                if len(snippet) > 60:
                    snippet = snippet[:60] + "..."
                user_str = f"User ID: {p['user_id']}" if p['user_id'] else "Guest"
                print(f"[{p['timestamp']}] ({user_str})")
                print(f"  Result: {p['prediction']} | Prob: {p['spam_probability']:.4f}")
                print(f"  Text: \"{snippet}\"")
                print("-" * 40)
    except sqlite3.OperationalError as e:
        print(f"Error: {e}")

    conn.close()

if __name__ == "__main__":
    view_database()
