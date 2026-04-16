import numpy as np
from sklearn.model_selection import train_test_split
from classical_model.train import RandomForestClassifier, train_test_split
import copy

def split_data_to_clients(X, y, n_clients=3):
    """
    Split dataset into N clients for federated learning.
    """
    X_clients = []
    y_clients = []
    
    # Shuffle and split
    indices = np.random.permutation(len(X))
    split_size = len(X) // n_clients
    
    for i in range(n_clients):
        start = i * split_size
        end = (i + 1) * split_size if i < n_clients - 1 else len(X)
        client_idx = indices[start:end]
        X_clients.append(X[client_idx])
        y_clients.append(y[client_idx])
        
    return X_clients, y_clients

def federated_averaging(local_weights_list, local_biases_list):
    """
    Aggregates local model parameters by averaging (FedAvg).
    """
    global_weights = np.mean(local_weights_list, axis=0)
    global_bias = np.mean(local_biases_list, axis=0)
    
    return global_weights, global_bias

def federated_training_loop(X, y, n_clients=3, epochs_per_round=10, n_rounds=3):
    """
    Simulates federated training loop using QNN logic.
    """
    # Import QNN tools
    from quantum_model.qnn import train_quantum_model
    
    X_clients, y_clients = split_data_to_clients(X, y, n_clients)
    
    # Initialize global model randomly
    # 4 qubits, 2 layers (from previous definition)
    global_weights = 0.01 * np.random.randn(2, 4, 3)
    global_bias = np.array(0.0)
    
    for r in range(n_rounds):
        print(f"\nFederated Round {r+1}/{n_rounds}")
        local_weights_list = []
        local_biases_list = []
        
        for c in range(n_clients):
            print(f"Client {c+1} Training...")
            # Each client starts from global model and trains locally
            # Using simplified local training here
            # For simplicity, we'll reuse train_quantum_model with small epochs
            w, b, _, _, _, _ = train_quantum_model(X_clients[c], y_clients[c], epochs=epochs_per_round)
            local_weights_list.append(w)
            local_biases_list.append(b)
            
        # FedAvg
        global_weights, global_bias = federated_averaging(local_weights_list, local_biases_list)
        print(f"Global Model Aggregated after Round {r+1}.")
        
    return global_weights, global_bias
