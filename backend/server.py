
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
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
from PIL import Image, ImageDraw, ImageFilter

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
    explanation: str
    heatmap_image: str  # Base64 string
    original_image: str # Base64 string

# --- Helper Functions ---
def process_image_simulation(image_bytes: bytes):
    """
    Simulates XAI heatmap generation.
    In a real system, this would run Grad-CAM on the CNN model.
    Here, we overlay a heatmap-like blob on the image.
    """
    try:
        # Open image
        img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        img = img.resize((300, 300))  # Normalize size for display
        
        # Create a copy for the heatmap
        heatmap = img.copy()
        draw = ImageDraw.Draw(heatmap, "RGBA")
        
        # Simulate a region of interest (randomly or center for demo)
        # For a demo, let's put it slightly off-center to look realistic
        w, h = img.size
        cx, cy = random.randint(w//4, 3*w//4), random.randint(h//4, 3*h//4)
        radius = random.randint(30, 60)
        
        # Draw a red/orange blob with alpha to simulate 'heat'
        # Inner core (hot)
        draw.ellipse([cx-radius//2, cy-radius//2, cx+radius//2, cy+radius//2], fill=(255, 0, 0, 180))
        # Outer glow (warm)
        draw.ellipse([cx-radius, cy-radius, cx+radius, cy+radius], fill=(255, 100, 0, 80))
        
        # Blend original and heatmap
        blended = Image.blend(img, heatmap, alpha=0.5)
        
        # Convert to base64
        buffered_original = io.BytesIO()
        img.save(buffered_original, format="JPEG")
        original_b64 = base64.b64encode(buffered_original.getvalue()).decode("utf-8")
        
        buffered_heatmap = io.BytesIO()
        blended.save(buffered_heatmap, format="JPEG")
        heatmap_b64 = base64.b64encode(buffered_heatmap.getvalue()).decode("utf-8")
        
        return original_b64, heatmap_b64
        
    except Exception as e:
        logger.error(f"Error processing image: {e}")
        return None, None

# --- Routes ---

@api_router.get("/")
async def root():
    return {"message": "Oral Cancer Detection API is running"}

@api_router.post("/predict", response_model=PredictionResponse)
async def predict_oral_cancer(file: UploadFile = File(...)):
    """
    Endpoint to process the image.
    SIMULATED AI: Returns mock prediction and generated heatmap.
    """
    contents = await file.read()
    
    # Simulate processing time (CNN inference)
    await asyncio.sleep(2) 
    
    # Process image (Resize & Generate Fake Heatmap)
    original_b64, heatmap_b64 = process_image_simulation(contents)
    
    if not original_b64:
        raise HTTPException(status_code=500, detail="Failed to process image")
        
    # Simulate Prediction Logic
    # In a real app, this comes from model.predict()
    # Randomly choose for demo variety, or bias towards 'Cancerous' for the 'Detection' demo
    options = ["Cancerous", "Non-Cancerous"]
    prediction = random.choices(options, weights=[0.7, 0.3])[0] # 70% chance of positive for demo
    
    confidence = round(random.uniform(0.85, 0.99), 2)
    
    explanation = (
        "High cellular density and irregular texture detected in the highlighted region. "
        "The XAI heatmap indicates significant abnormality consistent with malignant tissue patterns."
        if prediction == "Cancerous" else
        "Tissue structure appears normal. No significant irregularities detected in the oral mucosa."
    )

    return {
        "prediction": prediction,
        "confidence": confidence,
        "explanation": explanation,
        "heatmap_image": f"data:image/jpeg;base64,{heatmap_b64}",
        "original_image": f"data:image/jpeg;base64,{original_b64}"
    }

app.include_router(api_router)
