import os
import joblib
import pandas as pd
import numpy as np
from preprocessing.loader import preprocess_pipeline
from classical_model.train import train_classical_model

def train_and_save():
    # Load and preprocess
    file_path = os.path.join("data", "raw", "S2.pkl")
    X_scaled, y, scaler = preprocess_pipeline(file_path)
    
    # Train
    print("Training classical model...")
    rf, acc, cm, cr, X_test, y_test, y_pred = train_classical_model(X_scaled, y)
    
    # Save model and scaler
    model_dir = "saved_models"
    if not os.path.exists(model_dir):
        os.makedirs(model_dir)
        
    joblib.dump(rf, os.path.join(model_dir, "rf_model.pkl"))
    joblib.dump(scaler, os.path.join(model_dir, "scaler.pkl"))
    print(f"Model and scaler saved. Accuracy: {acc}")

if __name__ == "__main__":
    train_and_save()
