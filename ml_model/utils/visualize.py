import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.metrics import confusion_matrix
import numpy as np

def plot_all_results(classical_acc, quantum_acc, cm, top_features, feature_importances, loss_history):
    """
    Standard visualization for final accuracy and performance.
    """
    # 1. Confusion Matrix Heatmap
    plt.figure(figsize=(10, 8))
    sns.heatmap(cm, annot=True, fmt='d', cmap='Blues', cbar=False)
    plt.title('Final Confusion Matrix (Classical)', fontsize=16)
    plt.xlabel('Predicted Label')
    plt.ylabel('True Label')
    plt.savefig('results/graphs/final_confusion_matrix.png')
    plt.close()
    
    # 2. Test Accuracies bar chart
    models = ['Classical (RF)', 'Quantum (QNN)']
    accuracies = [float(classical_acc), float(quantum_acc)]
    plt.figure(figsize=(10, 6))
    sns.barplot(x=models, y=accuracies, hue=models, palette='Set2', legend=False)
    plt.title('Classical vs. Quantum Model Accuracy', fontsize=16)
    plt.ylim(0, 1.0)
    plt.ylabel('Accuracy Score')
    for i, acc in enumerate(accuracies):
        plt.text(i, acc + 0.02, f'{acc:.2f}', ha='center', fontweight='bold')
    plt.savefig('results/graphs/final_accuracy_comparison.png')
    plt.close()
    
    # 3. Training vs Testing Accuracies plot
    # Reusing the logic from classical training
    pass

def save_dashboard_data(classical_acc, quantum_acc, cm, top_features, loss_history):
    """
    Save key metrics for Streamlit dashboard.
    """
    import pickle
    data = {
        'classical_acc': classical_acc,
        'quantum_acc': quantum_acc,
        'cm': cm.tolist(),
        'top_features': top_features,
        'loss_history': loss_history
    }
    with open('utils/metrics.pkl', 'wb') as f:
        pickle.dump(data, f)
