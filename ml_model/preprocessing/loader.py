import pickle
import numpy as np
import pandas as pd
from sklearn.preprocessing import MinMaxScaler

def load_wesad_s2(file_path):
    """
    Load S2.pkl from WESAD dataset and extract chest signals: ECG, EDA, TEMP.
    """
    with open(file_path, 'rb') as f:
        data = pickle.load(f, encoding='latin1')
    
    # Extract chest signals
    chest_signals = data['signal']['chest']
    ecg = chest_signals['ECG'].flatten()
    eda = chest_signals['EDA'].flatten()
    temp = chest_signals['Temp'].flatten()
    labels = data['label'].flatten()
    
    # Create DataFrame for alignment
    df = pd.DataFrame({
        'ECG': ecg,
        'EDA': eda,
        'TEMP': temp,
        'label': labels
    })
    
    # Filter valid labels: 1 (baseline), 2 (stress), 3 (amusement)
    df = df[df['label'].isin([1, 2, 3])]
    
    return df

def extract_features(df, window_size=700):
    """
    Extract statistical features (mean, std, min, max) for each window.
    Window size corresponds to sampling rate (700Hz = 1 second window).
    """
    features = []
    labels = []
    
    # Group by label to ensure windows don't cross label boundaries
    for label, group in df.groupby('label'):
        # Iterate through windows
        for i in range(0, len(group) - window_size, window_size):
            window = group.iloc[i:i+window_size]
            
            # Statistical features for each signal
            feat = {}
            for col in ['ECG', 'EDA', 'TEMP']:
                feat[f'{col}_mean'] = window[col].mean()
                feat[f'{col}_std'] = window[col].std()
                feat[f'{col}_min'] = window[col].min()
                feat[f'{col}_max'] = window[col].max()
            
            features.append(feat)
            labels.append(label)
    
    feature_df = pd.DataFrame(features)
    # Map labels to 0, 1, 2 (binary or multi-class)
    # 1: baseline -> 0, 2: stress -> 1, 3: amusement -> 2
    label_map = {1: 0, 2: 1, 3: 2}
    labels = [label_map[l] for l in labels]
    
    return feature_df, np.array(labels)

def preprocess_pipeline(file_path):
    """
    Full preprocessing pipeline.
    """
    print("Loading data...")
    df = load_wesad_s2(file_path)
    
    print("Extracting features...")
    X, y = extract_features(df)
    
    print(f"Features extracted: {X.shape}")
    
    # Normalize features
    scaler = MinMaxScaler()
    X_scaled = scaler.fit_transform(X)
    X_scaled_df = pd.DataFrame(X_scaled, columns=X.columns)
    
    return X_scaled_df, y, scaler
