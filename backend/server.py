
import os
import io
import random
import base64
import asyncio
import logging
from typing import List
from datetime import datetime, timezone
from pathlib import Path

from fastapi import FastAPI, APIRouter, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance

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
        img = img.resize((400, 400))  # Higher res for report
        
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
async def predict_oral_cancer(file: UploadFile = File(...)):
    """
    Endpoint to process the image.
    SIMULATED AI: Returns detailed mock prediction and generated heatmap.
    """
    contents = await file.read()
    
    # Simulate processing time (CNN inference)
    await asyncio.sleep(2.5) 
    
    # Process image (Resize & Generate Fake Heatmap)
    original_b64, heatmap_b64 = process_image_simulation(contents)
    
    if not original_b64:
        raise HTTPException(status_code=500, detail="Failed to process image")
        
    # Simulate Prediction Logic
    options = ["Cancerous", "Non-Cancerous"]
    prediction = random.choices(options, weights=[0.65, 0.35])[0] 
    
    confidence = round(random.uniform(0.88, 0.99), 2)
    
    if prediction == "Cancerous":
        severity = random.choice(["Stage I (Early)", "Stage II (Moderate)", "Stage III (High Risk)"])
        location = random.choice(["Buccal Mucosa", "Lateral Tongue", "Floor of Mouth", "Soft Palate"])
        explanation = (
            f"The CNN model detected abnormal cellular proliferation in the {location}. "
            "Grad-CAM heatmap highlights a high-intensity activation region corresponding to irregular tissue texture and discoloration, "
            "which are strong indicators of malignant transformation."
        )
        recommendation = "Immediate biopsy recommended. Consult an oncologist for histopathological verification."
        details = {
            "Texture Asymmetry": "High",
            "Color Variation": "Detected (Red/White patches)",
            "Border Irregularity": "Significant"
        }
    else:
        severity = "Normal / Benign"
        location = "General Oral Cavity"
        explanation = (
            "The model analyzed the tissue structure and found no significant anomalies. "
            "The heatmap shows diffuse low-level activation, indicating uniform healthy tissue with no focal lesions."
        )
        recommendation = "Routine dental check-up advised. Maintain oral hygiene."
        details = {
            "Texture Asymmetry": "Low",
            "Color Variation": "Normal",
            "Border Irregularity": "None"
        }

    return {
        "prediction": prediction,
        "confidence": confidence,
        "severity": severity,
        "location": location,
        "explanation": explanation,
        "recommendation": recommendation,
        "heatmap_image": f"data:image/jpeg;base64,{heatmap_b64}",
        "original_image": f"data:image/jpeg;base64,{original_b64}",
        "details": details
    }

app.include_router(api_router)
