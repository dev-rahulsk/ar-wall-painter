from fastapi import FastAPI, File, UploadFile
from fastapi.responses import Response
from PIL import Image
import io
import cv2
import numpy as np

from .model import load_model
from .inference import segment_walls

app = FastAPI()

model, extractor = load_model()

@app.post("/segment-wall")
async def segment_wall(file: UploadFile = File(...)):
    image = Image.open(io.BytesIO(await file.read())).convert("RGB")

    # Binary mask: 0 or 255
    wall_mask = segment_walls(model, extractor, image)

    # 🔥 CONVERT TO RGBA (TRANSPARENT PNG)
    h, w = wall_mask.shape

    rgba = np.zeros((h, w, 4), dtype=np.uint8)
    rgba[..., 3] = wall_mask  # ALPHA CHANNEL ONLY

    success, encoded = cv2.imencode(".png", rgba)
    if not success:
        return Response(status_code=500)

    return Response(
        content=encoded.tobytes(),
        media_type="image/png"
    )
