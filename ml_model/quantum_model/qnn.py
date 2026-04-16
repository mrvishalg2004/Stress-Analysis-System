import pennylane as qml
from pennylane import numpy as np
import matplotlib.pyplot as plt
from sklearn.model_selection import train_test_split

def train_quantum_model(X, y, n_qubits=4, n_layers=2, epochs=50, lr=0.1):
    """
    Train a Quantum Neural Network for classification.
    """
    # 80/20 split
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)
    
    # Map labels to [-1, 1] for Pennylane expectations (or 0, 1 for binary)
    # Binary classification for simplicity: (Stress vs others) or (Multi-class with multiple models)
    # Map y=1 (stress) to +1, and y=0,2 (others) to -1
    y_train_binary = np.where(y_train == 1, 1.0, -1.0)
    y_test_binary = np.where(y_test == 1, 1.0, -1.0)
    
    # Define Quantum Device
    dev = qml.device("default.qubit", wires=n_qubits)
    
    @qml.qnode(dev)
    def circuit(weights, features):
        qml.AngleEmbedding(features, wires=range(n_qubits), rotation='Y')
        qml.StronglyEntanglingLayers(weights, wires=range(n_qubits))
        return qml.expval(qml.PauliZ(0))
        
    def variational_classifier(weights, bias, x):
        return circuit(weights, x) + bias
        
    def square_loss(labels, predictions):
        loss = 0
        for l, p in zip(labels, predictions):
            loss += (l - p) ** 2
        return loss / len(labels)
        
    def cost(weights, bias, X, Y):
        predictions = [variational_classifier(weights, bias, x) for x in X]
        return square_loss(Y, predictions)
        
    # Initialize weights and bias
    weights = 0.01 * np.random.randn(n_layers, n_qubits, 3, requires_grad=True)
    bias = np.array(0.0, requires_grad=True)
    
    # Optimizer
    opt = qml.GradientDescentOptimizer(stepsize=lr)
    
    loss_history = []
    train_acc_history = []
    test_acc_history = []
    
    # Subsample x_train/y_train if too large for faster simulation
    if len(X_train) > 300:
        indices = np.random.choice(len(X_train), 300, replace=False)
        X_train_sub = X_train[indices]
        y_train_sub = y_train_binary[indices]
    else:
        X_train_sub = X_train
        y_train_sub = y_train_binary
        
    print(f"Starting Quantum Training for {epochs} epochs (Subsampled for speed)...")
    for i in range(epochs):
        # Update weights
        weights, bias, _, _ = opt.step(cost, weights, bias, X_train_sub, y_train_sub)
        
        # Calculate loss and accuracies
        current_loss = cost(weights, bias, X_train_sub, y_train_sub)
        loss_history.append(current_loss)
        
        # Calculate accuracies for tracking
        train_preds = [np.sign(variational_classifier(weights, bias, x)) for x in X_train_sub]
        train_acc = np.mean(train_preds == y_train_sub)
        train_acc_history.append(train_acc)
        
        test_preds_curr = [np.sign(variational_classifier(weights, bias, x)) for x in X_test]
        test_acc_curr = np.mean(test_preds_curr == y_test_binary)
        test_acc_history.append(test_acc_curr)
        
        if (i + 1) % 5 == 0:
            print(f"Epoch {i+1}/{epochs} - Loss: {current_loss:.4f} - Train Acc: {train_acc:.2f} - Test Acc: {test_acc_curr:.2f}")
            
    # Final Test accuracy
    test_preds = [np.sign(variational_classifier(weights, bias, x)) for x in X_test]
    test_acc = np.mean(test_preds == y_test_binary)
    print(f"Quantum Test Accuracy: {test_acc:.4f}")
    
    return weights, bias, loss_history, train_acc_history, test_acc_history, test_acc

def plot_quantum_performance(loss_history, train_acc_history, test_acc_history):
    """
    Plot loss and accuracy vs epochs for quantum training.
    """
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(16, 6))
    
    # Loss plot
    ax1.plot(range(len(loss_history)), loss_history, 'b-', label='Quantum Loss')
    ax1.set_title('Quantum Training Loss', fontsize=14)
    ax1.set_xlabel('Epochs')
    ax1.set_ylabel('Loss')
    ax1.grid(True)
    ax1.legend()
    
    # Accuracy plot
    ax2.plot(range(len(train_acc_history)), train_acc_history, 'g-', label='Train Accuracy')
    ax2.plot(range(len(test_acc_history)), test_acc_history, 'r--', label='Test Accuracy')
    ax2.set_title('Quantum Accuracy: Training vs. Testing', fontsize=14)
    ax2.set_xlabel('Epochs')
    ax2.set_ylabel('Accuracy')
    ax2.grid(True)
    ax2.legend()
    
    plt.tight_layout()
    plt.savefig('results/graphs/quantum_performance.png')
    plt.close()
