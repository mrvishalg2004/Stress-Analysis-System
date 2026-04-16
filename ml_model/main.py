import os
import sys
import numpy as np
import pandas as pd
from preprocessing.loader import preprocess_pipeline
from classical_model.train import (
    train_classical_model, 
    get_top_features, 
    plot_accuracy_vs_trees, 
    plot_feature_importance,
    accuracy_score,
    train_test_split
)
from quantum_model.qnn import train_quantum_model, plot_quantum_performance
from federated.aggregator import federated_training_loop
from utils.visualize import plot_all_results, save_dashboard_data
import matplotlib.pyplot as plt

# Set seed for reproducibility
np.random.seed(42)

def run_project():
    """
    Main entry point for Classical-Quantum Federated Learning for Stress Detection.
    """
    print("="*40)
    print("Classical-Quantum Federated Learning for Stress Detection")
    print("Dataset: WESAD (S2.pkl)")
    print("="*40)
    
    # 1. DATASET HANDLING & PREPROCESSING
    # Adjust path if script runs from within project or workspace
    file_path = os.path.join("data", "raw", "S2.pkl")
    if not os.path.exists(file_path):
        # Full relative path if needed
        file_path = os.path.join("project", "data", "raw", "S2.pkl")
        
    X_scaled, y, scaler = preprocess_pipeline(file_path)
    
    # Stratified split 80/20 for classical and overall evaluation
    X_train_c, X_test_c, y_train_c, y_test_c = train_test_split(X_scaled, y, test_size=0.2, stratify=y, random_state=42)
    
    # 2. CLASSICAL MODEL (RANDOM FOREST)
    print("\nTraining Classical Model (RandomForest)...")
    rf, c_acc, cm, cr, X_test, y_test, y_pred = train_classical_model(X_scaled, y)
    
    # Plots for classical model
    plot_accuracy_vs_trees(X_train_c, y_train_c, X_test_c, y_test_c)
    plot_feature_importance(rf, X_scaled.columns.tolist())
    
    # 3. FEATURE SELECTION
    print("\nReducing features for Quantum Model...")
    top_features, top_indices = get_top_features(rf, X_scaled.columns.tolist(), n=4)
    print(f"Top 4 selected features: {top_features}")
    
    # Reduce dataset for quantum
    X_quantum = X_scaled.iloc[:, top_indices].values
    
    # 4. QUANTUM MODEL (PENNYLANE)
    print("\nTraining Quantum Model (Basic)...")
    # Using small subsample for quantum speed during dev if needed, 
    # but let's try on full top-features for small circuit
    q_res = train_quantum_model(X_quantum, y, n_qubits=4, n_layers=2, epochs=20, lr=0.1)
    q_weights, q_bias, q_loss_history, q_train_acc, q_test_acc_hist, q_acc = q_res
    from quantum_model.qnn import plot_quantum_performance
    plot_quantum_performance(q_loss_history, q_train_acc, q_test_acc_hist)
    
    # 5. FEDERATED LEARNING (QUANTUM)
    print("\nStarting Federated Learning Simulation (3 clients)...")
    fed_weights, fed_bias = federated_training_loop(X_quantum, y, n_clients=3, epochs_per_round=5, n_rounds=2)
    
    # Local client eval logic (Optional, let's keep global for now)
    print("\nFinal Global Aggregated Model obtained.")
    
    # 6. FINAL VISUALIZATION & OUTPUT
    print("\nSaving final results...")
    plot_all_results(c_acc, q_acc, cm, top_features, rf.feature_importances_, q_loss_history)
    save_dashboard_data(c_acc, q_acc, cm, top_features, q_loss_history)
    
    print("\n" + "="*40)
    print(f"FINAL CLASSICAL ACCURACY: {c_acc*100:.2f}%")
    print(f"FINAL QUANTUM ACCURACY: {q_acc*100:.2f}%")
    print("Project complete! Run 'streamlit run dashboard.py' to view the dashboard.")
    print("="*40)

if __name__ == "__main__":
    # Ensure current dir is project dir if needed
    run_project()
