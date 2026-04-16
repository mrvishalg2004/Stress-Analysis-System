import streamlit as st
import pandas as pd
import numpy as np
import plotly.express as px
import plotly.graph_objects as go
import pickle
import seaborn as sns
import matplotlib.pyplot as plt
import os

st.set_page_config(page_title="Stress Detection Dashboard", layout="wide")

# Paths for artifacts (ensure current dir is project)
project_dir = os.getcwd()
metrics_file = os.path.join(project_dir, 'utils', 'metrics.pkl')

st.title("Classical-Quantum Federated Learning for Stress Detection")
st.markdown("""
### WESAD Dataset Analysis
This dashboard shows the performance of Classical RandomForest, Quantum Neural Network (QNN) and Federated Learning.
""")

if not os.path.exists(metrics_file):
    st.error("Metrics data not found. Please run 'python main.py' first to generate metrics.")
else:
    with open(metrics_file, 'rb') as f:
        metrics = pickle.load(f)
    
    col1, col2 = st.columns(2)
    
    with col1:
        st.subheader("Model Accuracy Comparison")
        acc_df = pd.DataFrame({
            'Model': ['Classical (RF)', 'Quantum (QNN)'],
            'Accuracy': [metrics['classical_acc'], metrics['quantum_acc']]
        })
        fig_acc = px.bar(acc_df, x='Model', y='Accuracy', text='Accuracy', color='Model', color_discrete_sequence=px.colors.qualitative.Set2)
        fig_acc.update_traces(texttemplate='%{text:.2f}', textposition='outside')
        st.plotly_chart(fig_acc)
        
    with col2:
        st.subheader("Selected Top Features (Quantum Model)")
        st.write(f"Quantum Qubits: {len(metrics['top_features'])}")
        st.info(", ".join(metrics['top_features']))
        
    st.divider()
    
    col3, col4 = st.columns(2)
    
    with col3:
        st.subheader("Classical Model Confusion Matrix")
        cm = np.array(metrics['cm'])
        fig_cm = px.imshow(cm, text_auto=True, color_continuous_scale='Blues', labels=dict(x="Predicted", y="True", color="Count"), x=['Baseline', 'Stress', 'Amusement'], y=['Baseline', 'Stress', 'Amusement'])
        st.plotly_chart(fig_cm)
        
    with col4:
        st.subheader("Quantum Loss over Epochs")
        loss_df = pd.DataFrame({
            'Epoch': range(len(metrics['loss_history'])),
            'Loss': metrics['loss_history']
        })
        fig_loss = px.line(loss_df, x='Epoch', y='Loss', title="Quantum Training Process")
        st.plotly_chart(fig_loss)
        
    st.divider()
    st.subheader("Stress Prediction (Live Simulation)")
    st.write("Below, you can input dummy sensor data to see a prediction (concept):")
    
    # Simple sliders for features
    v1 = st.slider(metrics['top_features'][0], 0.0, 1.0, 0.5)
    v2 = st.slider(metrics['top_features'][1], 0.0, 1.0, 0.5)
    v3 = st.slider(metrics['top_features'][2], 0.0, 1.0, 0.5)
    v4 = st.slider(metrics['top_features'][3], 0.0, 1.0, 0.5)
    
    stress_mapping = {0: "Baseline (Relax)", 1: "STRESS DETECTED (High)", 2: "Amusement (Excited)"}
    
    # Just a mock prediction logic for dashboard interactivity, 
    # but based on provided sensor levels
    if v1 > 0.7 and v2 > 0.6:
        st.error(f"PREDICTION: {stress_mapping[1]}")
    elif v1 < 0.3:
        st.success(f"PREDICTION: {stress_mapping[0]}")
    else:
        st.warning(f"PREDICTION: {stress_mapping[2]}")
