import sys
import json
import joblib
import numpy as np
import pandas as pd
import os
import warnings

# Suppress UserWarnings for feature names
warnings.filterwarnings("ignore", category=UserWarning)

LEVEL20_FEATURES = [
    "ecg_mean", "ecg_std", "ecg_min", "ecg_iqr", "ecg_energy",
    "eda_mean", "eda_std", "eda_min", "eda_max", "eda_median",
    "eda_iqr", "eda_energy", "eda_slope", "temp_mean", "temp_std",
    "temp_min", "temp_max", "temp_median", "temp_iqr", "temp_energy"
]

def _to_float(value, default=0.5):
    try:
        return float(value)
    except (TypeError, ValueError):
        return float(default)


def _canonical_label(label):
    text = str(label).strip().lower()

    if text in {"low", "normal", "baseline", "no_stress", "nostress"}:
        return "low"
    if text in {"high", "stress", "stressed", "high_stress", "high stress"}:
        return "high"
    if text in {"medium", "med", "moderate", "medium_stress", "medium stress"}:
        return "medium"

    return "low"


def _display_label(canonical_label):
    mapping = {
        "low": "Normal",
        "medium": "Medium Stress",
        "high": "High Stress"
    }
    return mapping.get(canonical_label, "Normal")


def _build_feature_frame(input_features):
    cols = [
        "ECG_mean", "ECG_std", "ECG_min", "ECG_max",
        "EDA_mean", "EDA_std", "EDA_min", "EDA_max",
        "TEMP_mean", "TEMP_std", "TEMP_min", "TEMP_max"
    ]

    processed_inputs = {}
    for col in cols:
        if col in input_features:
            processed_inputs[col] = _to_float(input_features[col])
        elif "_std" in col:
            processed_inputs[col] = _to_float(input_features.get("ECG_std"), 0.1)
        elif "_min" in col:
            mean_key = col.replace("_min", "_mean")
            processed_inputs[col] = _to_float(input_features.get(mean_key), 0.5) - 0.10
        elif "_max" in col:
            mean_key = col.replace("_max", "_mean")
            processed_inputs[col] = _to_float(input_features.get(mean_key), 0.5) + 0.10
        else:
            processed_inputs[col] = 0.5

    return pd.DataFrame([processed_inputs], columns=cols)


def _build_level20_frame(features_df):
    row = features_df.iloc[0]

    ecg_mean = _to_float(row.get("ECG_mean"), 0.5)
    ecg_std = abs(_to_float(row.get("ECG_std"), 0.1))
    ecg_min = _to_float(row.get("ECG_min"), ecg_mean - 0.1)

    eda_mean = _to_float(row.get("EDA_mean"), 0.5)
    eda_std = abs(_to_float(row.get("EDA_std"), 0.1))
    eda_min = _to_float(row.get("EDA_min"), eda_mean - 0.1)
    eda_max = _to_float(row.get("EDA_max"), eda_mean + 0.1)

    temp_mean = _to_float(row.get("TEMP_mean"), 0.5)
    temp_std = abs(_to_float(row.get("TEMP_std"), 0.1))
    temp_min = _to_float(row.get("TEMP_min"), temp_mean - 0.1)
    temp_max = _to_float(row.get("TEMP_max"), temp_mean + 0.1)

    # Build a stable 20-feature vector expected by wrapper models.
    data = {
        "ecg_mean": ecg_mean,
        "ecg_std": ecg_std,
        "ecg_min": ecg_min,
        "ecg_iqr": 1.349 * ecg_std,
        "ecg_energy": ecg_mean**2 + ecg_std**2,
        "eda_mean": eda_mean,
        "eda_std": eda_std,
        "eda_min": eda_min,
        "eda_max": eda_max,
        "eda_median": eda_mean,
        "eda_iqr": 1.349 * eda_std,
        "eda_energy": eda_mean**2 + eda_std**2,
        "eda_slope": eda_max - eda_min,
        "temp_mean": temp_mean,
        "temp_std": temp_std,
        "temp_min": temp_min,
        "temp_max": temp_max,
        "temp_median": temp_mean,
        "temp_iqr": 1.349 * temp_std,
        "temp_energy": temp_mean**2 + temp_std**2,
    }

    return pd.DataFrame([data], columns=LEVEL20_FEATURES)


def _decode_classes(classes, label_encoder=None, class_names=None):
    decoded = []

    for cls in classes:
        cls_int = _safe_int(cls)
        if cls_int is not None and label_encoder is not None:
            try:
                decoded.append(str(label_encoder.inverse_transform([cls_int])[0]))
                continue
            except Exception:
                pass

        if cls_int is not None and class_names and 0 <= cls_int < len(class_names):
            decoded.append(str(class_names[cls_int]))
            continue

        decoded.append(str(cls))

    return decoded


def _quantum_features_from_level2(level2_model, level20_values):
    pca = level2_model.get("pca")
    angle_scaler = level2_model.get("angle_scaler")

    if pca is not None and angle_scaler is not None:
        pca_feats = pca.transform(level20_values)
        q_angles = angle_scaler.transform(pca_feats)
    else:
        q_angles = np.clip(level20_values[:, :4], -1.0, 1.0)

    q_expectations = np.cos(q_angles)
    return q_expectations, q_angles


def _extract_proba(model, features_df, bundle=None):
    class_names = bundle.get("class_names") if isinstance(bundle, dict) else None

    if isinstance(model, dict):
        # Level 1 wrapper: {model, label_encoder, ...}
        if "model" in model and hasattr(model["model"], "predict_proba"):
            level20 = _build_level20_frame(features_df)
            probs = np.asarray(model["model"].predict_proba(level20)[0], dtype=float)
            classes = getattr(model["model"], "classes_", list(range(len(probs))))
            classes = _decode_classes(classes, model.get("label_encoder"), class_names)
            return probs, classes

        # Level 2 wrapper: {pca, angle_scaler, classifier, label_encoder, ...}
        if "classifier" in model and hasattr(model["classifier"], "predict_proba"):
            level20 = _build_level20_frame(features_df).values
            q_exp, q_angles = _quantum_features_from_level2(model, level20)
            level2_input = np.concatenate([q_exp, q_angles], axis=1)
            probs = np.asarray(model["classifier"].predict_proba(level2_input)[0], dtype=float)
            classes = getattr(model["classifier"], "classes_", list(range(len(probs))))
            classes = _decode_classes(classes, model.get("label_encoder"), class_names)
            return probs, classes

        # Level 3 wrapper: {client_models, client_weights, label_encoder, ...}
        if "client_models" in model and model.get("client_models"):
            level20 = _build_level20_frame(features_df).values

            level2_model = None
            if isinstance(bundle, dict):
                level2_model = bundle.get("models", {}).get("level2")
            if isinstance(level2_model, dict):
                q_exp, q_angles = _quantum_features_from_level2(level2_model, level20)
            else:
                q_angles = np.clip(level20[:, :4], -1.0, 1.0)
                q_exp = np.cos(q_angles)

            level3_input = np.concatenate([level20, q_exp, q_angles], axis=1)

            client_models = model.get("client_models") or []
            client_weights = model.get("client_weights") or []
            if not client_weights or len(client_weights) != len(client_models):
                client_weights = [1.0 for _ in client_models]

            weighted = None
            total_weight = 0.0
            classes = None

            for client_model, client_weight in zip(client_models, client_weights):
                if hasattr(client_model, "predict_proba"):
                    client_probs = np.asarray(client_model.predict_proba(level3_input)[0], dtype=float)
                    classes = getattr(client_model, "classes_", list(range(len(client_probs))))
                elif hasattr(client_model, "predict"):
                    pred = client_model.predict(level3_input)[0]
                    client_probs = np.zeros(3, dtype=float)
                    pred_idx = _safe_int(pred)
                    if pred_idx is not None and 0 <= pred_idx < 3:
                        client_probs[pred_idx] = 1.0
                    else:
                        client_probs[0] = 1.0
                    classes = [0, 1, 2]
                else:
                    continue

                w = float(client_weight)
                if weighted is None:
                    weighted = w * client_probs
                else:
                    weighted += w * client_probs
                total_weight += w

            if weighted is not None and total_weight > 0:
                probs = weighted / total_weight
                classes = classes if classes is not None else [0, 1, 2]
                classes = _decode_classes(classes, model.get("label_encoder"), class_names)
                return probs, classes

        return None, None

    if hasattr(model, "predict_proba"):
        probabilities = np.asarray(model.predict_proba(features_df)[0], dtype=float)
        classes = getattr(model, "classes_", list(range(len(probabilities))))
        return probabilities, classes

    if hasattr(model, "predict"):
        pred = model.predict(features_df)[0]
        one_hot = np.zeros(3, dtype=float)
        idx_map = {"low": 0, "medium": 1, "high": 2}
        one_hot[idx_map[_canonical_label(pred)]] = 1.0
        return one_hot, ["low", "medium", "high"]

    return None, None


def _safe_int(value):
    try:
        return int(value)
    except (TypeError, ValueError):
        return None


def _to_canonical_proba(probabilities, classes, class_names=None):
    canonical = {"low": 0.0, "medium": 0.0, "high": 0.0}

    fallback_numeric_map = {0: "low", 1: "high", 2: "medium"}

    for idx, (cls, prob) in enumerate(zip(classes, probabilities)):
        text_key = _canonical_label(cls)
        key = text_key

        cls_as_int = _safe_int(cls)
        if cls_as_int is not None:
            if class_names and 0 <= cls_as_int < len(class_names):
                key = _canonical_label(class_names[cls_as_int])
            else:
                key = fallback_numeric_map.get(cls_as_int, text_key)
        elif class_names and idx < len(class_names):
            # Last-resort positional alignment for non-numeric class labels.
            key = _canonical_label(class_names[idx])

        canonical[key] += float(prob)

    return np.array([canonical["low"], canonical["medium"], canonical["high"]], dtype=float)


def _load_models_bundle_from_dir(model_dir):
    bundle_path = os.path.join(model_dir, "combined_hybrid.joblib")
    rf_path = os.path.join(model_dir, "rf_model.pkl")

    if not os.path.exists(bundle_path):
        if os.path.exists(rf_path):
            return {
                "type": "single",
                "model": joblib.load(rf_path),
                "class_names": None,
                "source_dir": model_dir,
            }
        return None

    bundle_obj = joblib.load(bundle_path)

    # Case 1: combined_hybrid is a ready-to-predict estimator/pipeline.
    if hasattr(bundle_obj, "predict") or hasattr(bundle_obj, "predict_proba"):
        return {
            "type": "single",
            "model": bundle_obj,
            "class_names": None,
            "source_dir": model_dir,
        }

    # Case 2: combined_hybrid is metadata, load underlying source models if present.
    if isinstance(bundle_obj, dict):
        source_models = bundle_obj.get("source_models", {}) or {}
        weights = bundle_obj.get("weights", {}) or {}
        class_names = bundle_obj.get("class_names") or []

        loaded = {}
        for level_name, file_name in source_models.items():
            source_path = os.path.join(model_dir, file_name)
            if os.path.exists(source_path):
                try:
                    loaded[level_name] = joblib.load(source_path)
                except Exception:
                    continue

        # Safe fallback: if source models are missing, use classical RF so API never breaks.
        if not loaded and os.path.exists(rf_path):
            loaded["level1"] = joblib.load(rf_path)
            weights["level1"] = float(weights.get("level1", 1.0))

        if loaded:
            return {
                "type": "ensemble",
                "models": loaded,
                "weights": weights,
                "class_names": class_names,
                "source_dir": model_dir,
            }

    if os.path.exists(rf_path):
        return {
            "type": "single",
            "model": joblib.load(rf_path),
            "class_names": None,
            "source_dir": model_dir,
        }

    return None


def _bundle_score(bundle):
    if not bundle:
        return -1
    if bundle.get("type") == "ensemble":
        return 100 + len(bundle.get("models", {}))
    return 10


def _load_models_bundle(base_dir):
    candidate_dirs = [
        os.path.join(base_dir, "models"),
        os.path.join(base_dir, "saved_models"),
        base_dir,
    ]

    best_bundle = None
    for candidate in candidate_dirs:
        if not os.path.isdir(candidate):
            continue
        loaded = _load_models_bundle_from_dir(candidate)
        if loaded and _bundle_score(loaded) > _bundle_score(best_bundle):
            best_bundle = loaded

    return best_bundle


def _predict_with_bundle(bundle, features_df):
    class_names = bundle.get("class_names")

    if bundle["type"] == "single":
        proba, classes = _extract_proba(bundle["model"], features_df, bundle)
        if proba is None:
            return "Normal", 0.5
        canonical_proba = _to_canonical_proba(proba, classes, class_names)
        best_idx = int(np.argmax(canonical_proba))
        labels = ["low", "medium", "high"]
        return _display_label(labels[best_idx]), float(np.max(canonical_proba))

    weighted = np.zeros(3, dtype=float)
    total_weight = 0.0

    for level_name, model in bundle["models"].items():
        model_weight = float(bundle["weights"].get(level_name, 1.0))
        proba, classes = _extract_proba(model, features_df, bundle)
        if proba is None:
            continue

        canonical_proba = _to_canonical_proba(proba, classes, class_names)
        weighted += model_weight * canonical_proba
        total_weight += model_weight

    if total_weight <= 0:
        return "Normal", 0.5

    blended = weighted / total_weight
    best_idx = int(np.argmax(blended))
    labels = ["low", "medium", "high"]
    return _display_label(labels[best_idx]), float(np.max(blended))


def predict(input_features):
    model_base_dir = os.path.dirname(__file__)
    bundle = _load_models_bundle(model_base_dir)

    if bundle is None:
        return {"result": "Stable State", "accuracy": 0.5}

    feat_df = _build_feature_frame(input_features)
    result, confidence = _predict_with_bundle(bundle, feat_df)

    sugar = _to_float(input_features.get("sugar"), 0.5)
    if result == "Normal" and sugar > 0.9:
        result += " (Check Glucose)"
    if result == "High Stress" and sugar > 0.85:
        result += " (Glucose Alert)"

    confidence = float(np.clip(confidence, 0.0, 1.0))
    return {"result": result, "accuracy": confidence}

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(json.dumps({"error": "No input provided"}))
        sys.exit(1)
    try:
        inputs = json.loads(sys.argv[1])
        res = predict(inputs)
        print(json.dumps(res))
    except Exception as e:
        print(json.dumps({"error": str(e)}))
        sys.exit(1)
