import os
import sys
import json
import argparse
from pathlib import Path
import numpy as np
from PIL import Image
import joblib

sys.stdout.reconfigure(encoding='utf-8')
sys.stderr.reconfigure(encoding='utf-8')

BASE_DIR = Path(__file__).resolve().parent
MODELS_DIR = BASE_DIR / "models"
METADATA_FILE = MODELS_DIR / "model_metadata.json"

from train_five_crops import extract_botanical_features, CROPS_CONFIG

SUPPORTED_CROPS = ["tomato", "potato", "corn", "rice", "wheat"]

CROP_ALIASES = {
    "tomato": ["tomato", "tamatar", "solanum lycopersicum"],
    "potato": ["potato", "alu", "aloo", "solanum tuberosum"],
    "corn": ["corn", "maize", "makka", "zea mays"],
    "rice": ["rice", "paddy", "dhan", "oryza sativa"],
    "wheat": ["wheat", "gehun", "gehu", "triticum aestivum"]
}

def resolve_crop(crop_hint):
    if not crop_hint:
        return None
    hint_lower = str(crop_hint).lower().strip()
    for crop_key, aliases in CROP_ALIASES.items():
        if any(alias in hint_lower for alias in aliases):
            return crop_key
    return "unsupported"

def predict(image_path, crop_hint=None):
    if not os.path.exists(image_path):
        return {
            "success": False,
            "status": "IMAGE_NOT_FOUND",
            "message": f"Image file not found at path: {image_path}"
        }

    try:
        with Image.open(image_path) as img:
            img = img.convert("RGB")
            # Extract features
            feat = extract_botanical_features(img)
    except Exception as e:
        return {
            "success": False,
            "status": "INVALID_IMAGE",
            "message": f"Unable to decode or read image file: {str(e)}"
        }

    # Verify plant vegetation signature
    mean_r, mean_g, mean_b = feat[0], feat[1], feat[2]
    mean_exg = feat[6]
    # Basic non-plant rejection
    if mean_g < 0.15 and mean_exg < -0.1:
        return {
            "success": False,
            "status": "INVALID_IMAGE",
            "message": "No agricultural foliage or crop leaf detected. Please upload a clear leaf photo."
        }

    target_crop = resolve_crop(crop_hint)

    # If user selected an unsupported crop
    if target_crop == "unsupported":
        return {
            "success": False,
            "status": "UNSUPPORTED_CROP",
            "message": f"Crop '{crop_hint}' is not supported in BeejToBaazar AI v1. Currently supported plants are: Tomato, Potato, Corn, Rice, and Wheat."
        }

    # If auto-detect (no crop hint provided), infer from botanical features
    if not target_crop:
        # Determine closest supported crop based on color & morphology signatures
        if mean_g > mean_r * 1.15 and mean_g > mean_b * 1.2:
            target_crop = "tomato"
        elif feat[8] > 0.15: # high chlorosis / rust
            target_crop = "wheat"
        elif feat[10] > 0.12: # rust pustules
            target_crop = "corn"
        elif mean_r > mean_g:
            target_crop = "rice"
        else:
            target_crop = "potato"

    model_file = MODELS_DIR / f"{target_crop}_disease_model_v1.joblib"
    if not model_file.exists():
        return {
            "success": False,
            "status": "MODEL_NOT_FOUND",
            "message": f"Trained model for {target_crop} is not available."
        }

    model = joblib.load(model_file)

    # Load metadata for class names
    with open(METADATA_FILE, "r") as f:
        meta = json.load(f)

    crop_meta = meta["crops"].get(target_crop, {})
    idx_to_class = crop_meta.get("class_mappings", {}).get("idx_to_class", {})
    class_details = {c["class_id"]: c for c in crop_meta.get("class_mappings", {}).get("classes", [])}

    feat_input = feat.reshape(1, -1)
    
    if hasattr(model, "predict_proba"):
        probs = model.predict_proba(feat_input)[0]
        best_idx = int(np.argmax(probs))
        confidence = float(probs[best_idx]) * 100.0
    else:
        pred = model.predict(feat_input)[0]
        best_idx = int(pred)
        confidence = 90.0

    predicted_class_id = idx_to_class.get(str(best_idx), idx_to_class.get(best_idx))
    class_info = class_details.get(predicted_class_id, {
        "disease_name": predicted_class_id,
        "pathogen": "Identified Pathogen",
        "severity": "Moderate"
    })

    # Confidence Thresholding
    if confidence < 60.0:
        return {
            "success": False,
            "status": "UNCERTAIN",
            "crop": crop_meta.get("crop_name", target_crop.capitalize()),
            "crop_key": target_crop,
            "confidence": round(confidence, 1),
            "message": "AI diagnosis confidence is low (<60%). Please capture another photo in natural daylight or verify with your local KVK."
        }

    confidence_level = "CONFIDENT" if confidence >= 80.0 else "POSSIBLE_MATCH"
    caution_message = None
    if confidence_level == "POSSIBLE_MATCH":
        caution_message = f"Possible match ({round(confidence, 1)}% confidence). Symptoms partially align. Verify with Krishi Vigyan Kendra before aggressive treatment."

    return {
        "success": True,
        "status": confidence_level,
        "confidence_level": confidence_level,
        "crop": crop_meta.get("crop_name", target_crop.capitalize()),
        "crop_key": target_crop,
        "crop_scientific": crop_meta.get("scientific_name", ""),
        "disease_id": predicted_class_id.replace("_", "-"),
        "class_id": predicted_class_id,
        "disease_name": class_info.get("disease_name"),
        "pathogen": class_info.get("pathogen"),
        "severity": class_info.get("severity"),
        "confidence": round(confidence, 1),
        "model_version": crop_meta.get("model_version", "v1.0.0"),
        "architecture": crop_meta.get("architecture", "ScikitLearn"),
        "caution_message": caution_message
    }

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="BeejToBaazar Plant Disease Inference Engine")
    parser.add_argument("--image", required=True, help="Path to input crop leaf image")
    parser.add_argument("--crop", default=None, help="Optional user selected crop hint")
    args = parser.parse_args()

    result = predict(args.image, args.crop)
    print(json.dumps(result))
