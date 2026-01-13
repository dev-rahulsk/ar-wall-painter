import torch
import numpy as np
import cv2

WALL_CLASS_ID = 0  # confirmed

def segment_walls(model, extractor, image):
    inputs = extractor(images=image, return_tensors="pt")
    inputs = {k: v.to(model.device) for k, v in inputs.items()}

    with torch.no_grad():
        outputs = model(**inputs)

    logits = outputs.logits

    logits = torch.nn.functional.interpolate(
        logits,
        size=(image.height, image.width),
        mode="bilinear",
        align_corners=False
    )

    predicted = logits.argmax(dim=1)[0].cpu().numpy()

    mask = np.zeros_like(predicted, dtype=np.uint8)
    mask[predicted == WALL_CLASS_ID] = 255

    # Optional smoothing (recommended)
    mask = cv2.GaussianBlur(mask, (11, 11), 0)

    return mask
