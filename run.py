import os
import sys
import subprocess
import time

def find_venv_python():
    # 1. Check venv in current directory (root)
    for path in [
        os.path.join("venv", "Scripts", "python.exe"),
        os.path.join("venv", "bin", "python"),
    ]:
        if os.path.exists(path):
            return path

    # 2. Check root .venv (Windows/Unix paths)
    for path in [
        os.path.join(".venv", "Scripts", "python.exe"),
        os.path.join(".venv", "bin", "python"),
    ]:
        if os.path.exists(path):
            return path
            
    # 3. Check nested venv in spam-detector
    for path in [
        os.path.join("spam-detector", "venv", "Scripts", "python.exe"),
        os.path.join("spam-detector", "venv", "bin", "python"),
    ]:
        if os.path.exists(path):
            return path

    return sys.executable  # Fallback to active python interpreter

def main():
    root_dir = os.path.dirname(os.path.abspath(__file__))
    os.chdir(root_dir)
    
    python_bin = find_venv_python()
    print(f"[*] Using python interpreter: {python_bin}")
    
    # Start Backend
    backend_script = os.path.join("backend", "app.py")
    print("[*] Starting Flask backend...")
    backend_process = subprocess.Popen(
        [python_bin, backend_script],
        cwd=root_dir
    )
    
    # Start Frontend
    print("[*] Starting React frontend (Vite)...")
    frontend_dir = os.path.join(root_dir, "frontend")
    
    npm_cmd = "npm"
    if os.name == "nt":
        npm_cmd = "npm.cmd"
        
    frontend_process = subprocess.Popen(
        [npm_cmd, "run", "dev"],
        cwd=frontend_dir
    )
    
    print("\n[+] Servers launched successfully!")
    print("    - Backend API: http://127.0.0.1:5000")
    print("    - React Frontend: http://localhost:5173")
    print("\nPress Ctrl+C to stop both servers...\n")
    
    try:
        while True:
            if backend_process.poll() is not None:
                print("[!] Flask backend stopped.")
                break
            if frontend_process.poll() is not None:
                print("[!] React frontend stopped.")
                break
            time.sleep(1)
    except KeyboardInterrupt:
        print("\n[!] Received Ctrl+C. Terminating servers...")
    finally:
        # Graceful shutdown of backend
        try:
            backend_process.terminate()
            backend_process.wait(timeout=2)
        except Exception:
            backend_process.kill()
            
        # Clean shutdown of frontend (Windows process tree handles node processes)
        try:
            if os.name == "nt":
                subprocess.run(
                    ["taskkill", "/F", "/T", "/PID", str(frontend_process.pid)],
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL
                )
            else:
                frontend_process.terminate()
                frontend_process.wait(timeout=2)
        except Exception:
            frontend_process.kill()
            
        print("[+] Cleanup complete. Both servers stopped.")

if __name__ == "__main__":
    main()
