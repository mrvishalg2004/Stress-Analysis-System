import pickle
import os

file_path = r"c:\Users\punam\OneDrive\Desktop\quatum encoding stress level prediction\project\data\raw\S2.pkl"
with open(file_path, 'rb') as f:
    data = pickle.load(f, encoding='latin1')
    
print("Keys in data:", data.keys())
print("Keys in signal['chest']:", data['signal']['chest'].keys())
