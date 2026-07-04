# 📧 Email Spam Detector

A full-stack, machine learning-powered web application for detecting spam emails. It uses a **Flask (Python)** backend serving a **Scikit-Learn** model and a modern **React (Vite)** frontend to provide a beautiful, real-time interactive UI.

---

## 🚀 Quick Start Guide

You can run both the frontend and backend simultaneously using the helper script `run.py`.

### 1. Set Up Python Virtual Environment
First, open your terminal at the root of the project directory and create a Python virtual environment:

#### Windows (Command Prompt / PowerShell)
```bash
python -m venv venv
```

#### macOS / Linux
```bash
python3 -m venv venv
```

---

### 2. Activate the Virtual Environment

#### Windows (Command Prompt)
```cmd
venv\Scripts\activate.bat
```

#### Windows (PowerShell)
```powershell
venv\Scripts\Activate.ps1
```
> **Note**: If you get a policy execution error in PowerShell, run `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` first.

#### macOS / Linux
```bash
source venv/bin/activate
```

---

### 3. Install Python Dependencies
With the virtual environment activated, install all backend machine learning and server packages:
```bash
pip install -r requirements.txt
```

---

### 4. Install Frontend Dependencies
Navigate to the frontend directory and install the Node.js packages:
```bash
cd frontend
npm install
cd ..
```

---

### 5. Run the Application
Start both the backend Flask server and the frontend React/Vite development server automatically using `run.py`:
```bash
python run.py
```

Once running, you can access:
- **React Frontend**: [http://localhost:5173](http://localhost:5173)
- **Flask Backend API**: [http://127.0.0.1:5000](http://127.0.0.1:5000)

To stop both servers, simply press `Ctrl + C` in the terminal running `run.py`.

---

## 📂 Project Structure

```text
spam-detector/
│
├── backend/                  # Flask Backend Service
│   ├── app.py                # Main Flask server & API endpoints
│   ├── database.py           # SQLite database configuration
│   └── requirements.txt      # Backend-specific package requirements
│
├── frontend/                 # React Frontend Application
│   ├── src/                  # React source files (App.jsx, main.jsx, etc.)
│   ├── index.html            # Vite HTML template
│   ├── package.json          # Node dependencies and scripts
│   └── vite.config.js        # Vite configuration
│
├── model/                    # ML Model & Training Pipelines
│   ├── train.py              # Script to train Scikit-learn model
│   ├── test_model.py         # Script to evaluate model
│   ├── spam_model.pkl        # Trained classifier (pickle)
│   └── vectorizer.pkl        # Fitted TF-IDF vectorizer (pickle)
│
├── data/                     # Dataset Files
│   └── emails.csv            # Training dataset
│
├── run.py                    # Root script to run both servers concurrently
├── requirements.txt          # Combined backend dependencies (root level)
└── .gitignore                # Tells Git which files/folders to ignore
```

---

## 🛠️ Detailed Walkthrough of `run.py`

The `run.py` file is a automation script written to make launching the application easy. Here is what it does under the hood:

1. **Locates the Python Interpreter**: It checks for the virtual environment (`venv`, `.venv`, or `spam-detector/venv`) in the project directory so it can execute python scripts using the correct installed packages rather than global ones.
2. **Launches Flask Backend**: Spawns a background process running `backend/app.py` on port `5000`.
3. **Launches React Frontend**: Spawns a background process running `npm run dev` inside the `frontend` folder on port `5173`.
4. **Monitors and Cleans Up**: Keeps both processes running and actively listens for `Ctrl + C` interrupt. When interrupted, it safely terminates both background processes, preventing port conflicts on subsequent runs.
