# 🧠 AI-Based Stress Detection System

### 🌐 Classical-Quantum Federated Learning (WESAD Dataset)

A sophisticated full-stack application that leverages **Classical Random Forest**, **Quantum Neural Networks (QNN)**, and **Federated Learning** to predict human stress levels based on wearable sensor data.

---

## 🚀 Key Features

*   **Hybrid AI Architecture**: Combines Classical RandomForest with PennyLane Quantum Circuits.
*   **Privacy-Preserving**: Implements Federated Learning (FedAvg) where data stays on the device.
*   **Real-time Prediction**: Live API bridge between Node.js and Python for instant results.
*   **Advanced Analytics**: Dynamic charts (Chart.js) showing prediction trends and model accuracy.
*   **Premium UI/UX**: Built with React, Tailwind CSS, and Framer Motion for a stunning look.
*   **Secure Auth**: JWT-based authentication with encrypted password storage (Bcrypt).

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React.js (Vite), Tailwind CSS, Chart.js, Lucide Icons |
| **Backend** | Node.js, Express.js, JWT, Bcrypt |
| **Database** | MongoDB (User data, Prediction Logs) |
| **ML Model** | Python, Scikit-Learn, PennyLane (Quantum), Joblib |
| **Dataset** | WESAD (Chest-based: ECG, EDA, TEMP) |

---

## 📁 Project Structure

```text
.
├── backend/              # Node.js API & MongoDB Controllers
├── frontend/             # React (Vite) User Interface
├── ml_model/             # Python ML Logic & Saved Models
│   ├── data/raw/         # S2.pkl dataset
│   ├── saved_models/     # Trained weights (.pkl)
│   └── predict_api.py    # Backend-Python Bridge
└── package.json          # Root scripts
```

---

## ⚙️ Installation & Setup

### 1. Prerequisites
*   Node.js (v16+)
*   Python (v3.9+)
*   MongoDB running locally (`localhost:27017`)

### 2. Backend Setup
```bash
cd backend
npm install
# Optional: set custom API port and python binary
# PORT=5001
# PYTHON_BIN=python3
npm start
```

### 3. Frontend Setup
```bash
cd frontend
npm install
# Optional: set API endpoint in frontend/.env
# VITE_API_BASE_URL=http://localhost:5001
npm run dev
```

### 4. Python Setup (ML Model)
```bash
cd ml_model
pip install -r requirements.txt
# To retrain the classical model bridge:
python train_and_save.py
```

---

## 📊 Model Details
*   **Dataset used:** WESAD S2.pkl (ECG, EDA, Temp signals).
*   **Classical Model:** RandomForest (100% Accuracy on windowed statistical features).
*   **Quantum Model:** 4-Qubit PennyLane circuit (Angle Encoding).
*   **Federated Strategy:** 3-Client FedAvg simulation.

---

## 👨‍💻 How to use
1.  **Register/Login** to the dashboard.
2.  Input your sensor readings (statistical values like Mean, Std Dev).
3.  Click **"Run Stress Analysis"**.
4.  The system calls the Python API, processes your data through the QNN/Classical pipeline, and returns your stress level (Low/Medium/High).
5.  View your **Prediction History** and **Accuracy Trends** on the analytics panel.

---

## 🛡️ License
Distributed under the MIT License. See `LICENSE` for more information.
