# Classical-Quantum Federated Learning for Stress Detection

Project for stress level prediction using the WESAD (Wearable Stress and Affect Detection) dataset.

## Features
- **Classical Model**: RandomForestClassifier with anti-overfitting techniques (CV, limited depth).
- **Quantum Model**: PennyLane-based Quantum Neural Network (QNN) with Angle Encoding and Strongly Entangling Layers.
- **Federated Learning**: Simulation of 3 clients using FedAvg to aggregate QNN weights.
- **Analysis**: Top features selection for quantum model from the classical feature importance.
- **Visualization**: Support for training/loss curves and a Streamlit dashboard.

## Project Structure
```
project/
├── data/raw/             # Dataset location (S2.pkl)
├── preprocessing/         # Data loading and feature extraction
├── classical_model/       # Classical RF implementation and eval
├── quantum_model/         # QNN circuit and training logic
├── federated/             # FedAvg aggregator logic
├── utils/                # Visualization and metrics logging
├── main.py                # Main execution script
├── dashboard.py           # Streamlit dashboard
├── requirements.txt       # Dependencies
└── README.md              # Project documentation
```

## How to Run
1. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
2. Run the main training pipeline:
   ```bash
   python main.py
   ```
3. Launch the Streamlit dashboard:
   ```bash
   streamlit run dashboard.py
   ```

## Key Results
- Classical Accuracy: Target 80%+
- Quantum Accuracy: Evaluated on top-4 features
- Federated Model: Aggregated global model from distributed clients
