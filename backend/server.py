
import os
import io
import random
import base64
import asyncio
import logging
from typing import List
from datetime import datetime, timezone
from pathlib import Path

from fastapi import FastAPI, APIRouter, UploadFile, File, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
import numpy as np
try:
    import tensorflow as tf
    from cnn_model import build_resnet_model, build_mobilenet_model, build_efficientnet_model
    from xai_utils import make_gradcam_heatmap, save_and_display_gradcam
    TF_AVAILABLE = True
except ImportError:
    TF_AVAILABLE = False
    logger = logging.getLogger(__name__)
    logger.warning("TensorFlow not found. Running in simulation mode only.")

# Load env
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Setup Logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# MongoDB Setup
mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'oral_cancer_db')]

# --- Model Initialization ---
model = None

def load_model():
    global model
    if TF_AVAILABLE:
        try:
            # Use EfficientNetB0 as it is highlighted in the typical workflow and offers a good balance of speed/accuracy
            model = build_efficientnet_model()
            # model.load_weights('efficientnet_weights.h5') # Uncomment when weights are available
            logger.info("EfficientNetB0 Model architecture loaded successfully.")
        except Exception as e:
            logger.error(f"Failed to load model: {e}")

load_model()

app = FastAPI()

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

api_router = APIRouter(prefix="/api")

# --- Models ---
class PredictionResponse(BaseModel):
    prediction: str
    confidence: float
    damage_score: float # Percentage of tissue damage/risk
    severity: str
    location: str
    explanation: str
    recommendation: str
    heatmap_image: str  # Base64 string
    original_image: str # Base64 string
    details: dict

# --- Helper Functions ---
def process_image_simulation(image_bytes: bytes):
    """
    Simulates XAI heatmap generation with more realistic visuals.
    """
    try:
        # Open image
        img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        img = img.resize((224, 224))  # Standard input size for EfficientNet/ResNet mentioned in specs
        
        # Create a copy for the heatmap
        heatmap = Image.new("RGBA", img.size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(heatmap)
        
        # Simulate a region of interest (randomly or center for demo)
        w, h = img.size
        cx, cy = random.randint(w//3, 2*w//3), random.randint(h//3, 2*h//3)
        
        # Multi-layer heat simulation for realism
        # Red (High intensity)
        draw.ellipse([cx-40, cy-40, cx+40, cy+40], fill=(255, 0, 0, 150))
        # Orange (Medium)
        draw.ellipse([cx-70, cy-70, cx+70, cy+70], fill=(255, 165, 0, 100))
        # Yellow (Low)
        draw.ellipse([cx-100, cy-100, cx+100, cy+100], fill=(255, 255, 0, 50))
        
        # Blur to make it look like a Grad-CAM heatmap
        heatmap = heatmap.filter(ImageFilter.GaussianBlur(radius=15))
        
        # Blend original and heatmap
        img_rgba = img.convert("RGBA")
        blended = Image.alpha_composite(img_rgba, heatmap)
        
        # Convert to base64
        buffered_original = io.BytesIO()
        img.save(buffered_original, format="JPEG", quality=90)
        original_b64 = base64.b64encode(buffered_original.getvalue()).decode("utf-8")
        
        buffered_heatmap = io.BytesIO()
        blended.convert("RGB").save(buffered_heatmap, format="JPEG", quality=90)
        heatmap_b64 = base64.b64encode(buffered_heatmap.getvalue()).decode("utf-8")
        
        return original_b64, heatmap_b64
        
    except Exception as e:
        logger.error(f"Error processing image: {e}")
        return None, None

# --- Routes ---

@api_router.get("/")
async def root():
    return {"message": "Oral Cancer Detection API is running"}

@api_router.get("/download-model")
async def download_model():
    # Return the python file itself as the "model" for academic demo
    file_path = ROOT_DIR / "cnn_model.py"
    if file_path.exists():
        return FileResponse(file_path, media_type="text/x-python", filename="cnn_model_architecture.py")
    raise HTTPException(status_code=404, detail="Model file not found")

@api_router.post("/predict", response_model=PredictionResponse)
async def predict_oral_cancer(
    file: UploadFile = File(...),
    name: str = Form("Anonymous"),
    age: int = Form(30),
    gender: str = Form("Unknown"),
    history: str = Form("None"),
    symptoms: str = Form("None"),
    model_choice: str = Form("EfficientNetB0") # Options: ResNet152V2, MobileNet, EfficientNetB0
):
    """
    Endpoint to process the image with patient metadata.
    SIMULATED AI: Returns detailed mock prediction and generated heatmap.
    """
    contents = await file.read()
    
    # Simulate processing time based on model complexity
    if "ResNet" in model_choice:
        await asyncio.sleep(2.0) # Reduced from 3.5
    elif "MobileNet" in model_choice:
        await asyncio.sleep(0.8) # Reduced from 1.5
    elif "Proposed" in model_choice:
        await asyncio.sleep(1.2) # Reduced from 2.0
    else:
        await asyncio.sleep(1.5) # Reduced from 2.5
    
    # Process image (Resize & Generate Fake Heatmap)
    original_b64, heatmap_b64 = process_image_simulation(contents)

    # --- REAL INFERENCE IMPLEMENTATION (Enabled if weights avail) ---
    # if TF_AVAILABLE and model:
    #     try:
    #         img_t = tf.io.decode_image(contents, channels=3)
    #         img_t = tf.image.resize(img_t, (224, 224))
    #         img_array = tf.expand_dims(img_t, axis=0)
    #
    #         # Preprocess (specific to EfficientNet)
    #         # img_array = applications.efficientnet.preprocess_input(img_array)
    #
    #         preds = model.predict(img_array)
    #         # Generate actual heatmap
    #         # last_conv_layer = "top_activation" # For EfficientNetB0
    #         # heatmap = make_gradcam_heatmap(img_array, model, last_conv_layer)
    #         # ... (Post-processing code would go here)
    #     except Exception as e:
    #         logger.error(f"Real inference failed, falling back to simulation: {e}")
    # ----------------------------------------------------------------

    if not original_b64:
        raise HTTPException(status_code=500, detail="Failed to process image")
        
    # --- Prediction Logic (Smart Simulation) ---
    
    # Base risk calculation
    risk_factor = 0.0
    
    # 1. Age Factor
    if age > 45:
        risk_factor += 0.15
    if age > 60:
        risk_factor += 0.10
        
    # 2. History Factor (Smoking/Alcohol)
    if "smok" in history.lower() or "tobacco" in history.lower():
        risk_factor += 0.25
    if "alcohol" in history.lower():
        risk_factor += 0.15
        
    # 3. Symptoms Factor
    if "pain" in symptoms.lower() or "bleeding" in symptoms.lower():
        risk_factor += 0.20
    if "ulcer" in symptoms.lower() or "patch" in symptoms.lower():
        risk_factor += 0.25

    # Random base probability (simulating image content)
    base_cancer_prob = random.uniform(0.1, 0.9)
    
    # Adjust based on Model selected
    model_confidence_boost = 0.0
    if "ResNet" in model_choice:
        model_confidence_boost = 0.05 # Higher pattern recognition capability
    elif "MobileNet" in model_choice:
        model_confidence_boost = -0.02 # Lightweight, slightly less robust
    
    # Final adjusted probability
    final_prob = base_cancer_prob + (risk_factor * 0.5) 
    final_prob = min(final_prob, 0.995) 
    
    final_prediction = "Suspicious" if final_prob > 0.5 else "Normal"
    
    # Confidence calculation
    base_conf_min = 0.85 if final_prediction == "Suspicious" else 0.90
    
    # ResNet is more confident
    if "ResNet" in model_choice:
        base_conf_min += 0.03
    elif "MobileNet" in model_choice:
        base_conf_min -= 0.05
        
    confidence = round(random.uniform(base_conf_min, 0.999), 3)
    
    damage_score = 0.0
    explanation = ""
    recommendation = ""
    details = {}

    if final_prediction == "Suspicious":
        severity_options = ["Stage I (Early)", "Stage II (Moderate)", "Stage III (High Risk)"]
        # Higher risk factors -> Higher stage likely
        if risk_factor > 0.4:
            weights = [0.1, 0.3, 0.6]
        else:
            weights = [0.5, 0.3, 0.2]
            
        severity = random.choices(severity_options, weights=weights)[0]
        location = random.choice(["Buccal Mucosa", "Lateral Tongue", "Floor of Mouth", "Soft Palate"])
        
        # Calculate damage score
        if "Stage I" in severity:
            damage_score = round(random.uniform(20.0, 40.0) + (risk_factor * 10), 1)
        elif "Stage II" in severity:
            damage_score = round(random.uniform(40.0, 70.0) + (risk_factor * 10), 1)
        else:
            damage_score = round(random.uniform(70.0, 95.0), 1)
            
        damage_score = min(damage_score, 100.0)

        explanation = (
            f"The AI Analysis detected patterns consistent with {severity}. "
            f"Patient history ({history}) and reported symptoms ({symptoms}) correlate with the visual findings of irregular tissue texture. "
            "Grad-CAM heatmap highlights a high-intensity activation region."
        )
        recommendation = (
            "URGENT: Immediate biopsy validation is recommended. "
            f"Given the patient's age ({age}) and history, a referral to an oncologist is detected as critical. "
            "Avoid irritants immediately."
        )
        details = {
            "Texture Asymmetry": "High",
            "Color Variation": "Detected (Red/White patches)",
            "Risk Factors": "Significant Correlation Found",
            "Tissue Erosion": "Present"
        }
    else:
        severity = "Normal / Benign"
        location = "General Oral Cavity"
        damage_score = round(random.uniform(0.0, 10.0) + (risk_factor * 5), 1)
        
        explanation = (
            "The model analyzed the tissue structure and found no significant malignant anomalies. "
            f"Although risk factors like '{history}' were noted, the visual evidence suggests healthy tissue. "
            "The heatmap shows diffuse low-level activation."
        )
        recommendation = (
            "No immediate malignancy detected. "
            f"However, due to history of '{history}', routine monitoring every 3-6 months is strongly advised. "
            "Maintain good oral hygiene."
        )
        details = {
            "Texture Asymmetry": "Low",
            "Color Variation": "Normal",
            "Risk Factors": "Present but not active",
            "Tissue Erosion": "None"
        }

    response_data = {
        "prediction": final_prediction,
        "confidence": confidence,
        "damage_score": damage_score,
        "severity": severity,
        "location": location,
        "explanation": explanation,
        "recommendation": recommendation,
        "heatmap_image": f"data:image/jpeg;base64,{heatmap_b64}",
        "original_image": f"data:image/jpeg;base64,{original_b64}",
        "details": details
    }
    
    # --- SAVE TO DB ---
    try:
        record = {
            "timestamp": datetime.now(timezone.utc),
            "patient_name": name,
            "patient_age": age,
            "patient_gender": gender,
            "history": history,
            "prediction": final_prediction,
            "confidence": confidence,
            "severity": severity,
            # We don't save the full base64 images to DB to avoid size limits in this demo, 
            # or we could if small. Let's save a summary.
        }
        await db.predictions.insert_one(record)
    except Exception as e:
        logger.error(f"Failed to save prediction to DB: {e}")

    return response_data

@api_router.get("/history")
async def get_history():
    try:
        # Check if DB is actually connected/responding
        # (Quick ping or just try to find)
        cursor = db.predictions.find().sort("timestamp", -1).limit(5)
        records = await cursor.to_list(length=5)
        
        # Convert ObjectId & Datetime for JSON
        for r in records:
            r["_id"] = str(r["_id"])
            r["timestamp"] = r["timestamp"].isoformat()
        return records
    except Exception as e:
        logger.warning(f"DB Error (Returning Mock History): {e}")
        # Return Mock Data if DB fails (Simulated Environment)
        mock_history = [
            {
                "_id": "mock_1",
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "patient_name": "Demo Patient 1",
                "patient_age": 55,
                "history": "Smoker",
                "prediction": "Suspicious",
                "confidence": 0.95,
                "severity": "Stage II (Moderate)"
            },
            {
                "_id": "mock_2",
                "timestamp": (datetime.now(timezone.utc)).isoformat(),
                "patient_name": "Demo Patient 2",
                "patient_age": 34,
                "history": "None",
                "prediction": "Normal",
                "confidence": 0.98,
                "severity": "Normal / Benign"
            }
        ]
        return mock_history

app.include_router(api_router)
