import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import accuracy_score, confusion_matrix, classification_report
import joblib

def train_classical_model(X, y):
    """
    Train RandomForest with anti-overfitting measures.
    """
    # Stratified split 80/20
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)

    # Tighter Regularization to avoid 1.0 accuracy (Overfitting Fix)
    rf = RandomForestClassifier(
        n_estimators=100,
        max_depth=3,            # Even lower depth
        min_samples_split=20,   # Higher thresholds
        min_samples_leaf=10, 
        random_state=42
    )
    
    # 🧪 TEST: Add intentional Noise to data to simulate real-world noise
    # (Prevents AI from just 'memorizing' the dataset)
    noise = 0.05 * np.random.normal(size=X_train.shape)
    X_train_noisy = X_train + noise
    
    # K-fold cross validation on original data
    cv_scores = cross_val_score(rf, X_train, y_train, cv=5)
    print(f"5-Fold Cross-Validation Scores: {cv_scores}")
    print(f"Mean CV Accuracy: {cv_scores.mean():.4f}")
    
    # Fit on noisy training data, test on clean data
    rf.fit(X_train_noisy, y_train)
    y_pred = rf.predict(X_test)
    
    acc = accuracy_score(y_test, y_pred)
    cm = confusion_matrix(y_test, y_pred)
    cr = classification_report(y_test, y_pred)
    
    print(f"Classical Test Accuracy: {acc:.4f}")
    
    # Generate and Save Graphs automatically
    try:
        print("Generating graphs...")
        feature_names = X.columns.tolist() if hasattr(X, 'columns') else [f'F{i}' for i in range(X.shape[1])]
        plot_feature_importance(rf, feature_names)
        plot_accuracy_vs_trees(X_train, y_train, X_test, y_test)
        print("Graphs saved in 'ml_model/classical_model/'")
    except Exception as plot_err:
        print(f"Plotting error: {plot_err}")

    print("Confusion Matrix:")
    print(cm)
    print("Classification Report:")
    print(cr)
    
    return rf, acc, cm, cr, X_test, y_test, y_pred

def get_top_features(rf, feature_names, n=4):
    """
    Get top N features from feature importance.
    """
    importances = rf.feature_importances_
    indices = np.argsort(importances)[::-1]
    top_indices = indices[:n]
    top_features = [feature_names[i] for i in top_indices]
    
    return top_features, top_indices

def plot_accuracy_vs_trees(X_train, y_train, X_test, y_test):
    """
    Plot how accuracy changes with the number of trees.
    """
    n_trees = [10, 20, 50, 100, 150, 200]
    train_accs = []
    test_accs = []
    
    for n in n_trees:
        rf = RandomForestClassifier(n_estimators=n, max_depth=5, random_state=42)
        rf.fit(X_train, y_train)
        train_accs.append(accuracy_score(y_train, rf.predict(X_train)))
        test_accs.append(accuracy_score(y_test, rf.predict(X_test)))
    
    plt.figure(figsize=(10, 6))
    plt.plot(n_trees, train_accs, label='Train Accuracy')
    plt.plot(n_trees, test_accs, label='Test Accuracy')
    plt.title('Accuracy vs Number of Trees', fontsize=16)
    plt.xlabel('Number of Trees')
    plt.ylabel('Accuracy')
    plt.legend()
    plt.grid(True)
    plt.savefig('results/graphs/classical_accuracy_vs_trees.png')
    plt.close()

def plot_feature_importance(rf, feature_names):
    """
    Plot feature importance.
    """
    importances = rf.feature_importances_
    indices = np.argsort(importances)[::-1]
    
    plt.figure(figsize=(12, 8))
    sns.barplot(x=importances[indices], y=[feature_names[i] for i in indices], palette='viridis')
    plt.title('Feature Importance (RandomForest)', fontsize=16)
    plt.xlabel('Importance Score')
    plt.ylabel('Features')
    plt.grid(axis='x')
    plt.savefig('results/graphs/classical_feature_importance.png')
    plt.close()
