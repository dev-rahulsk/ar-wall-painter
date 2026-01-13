import torch
from transformers import SegformerFeatureExtractor, SegformerForSemanticSegmentation

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"

def load_model():
    feature_extractor = SegformerFeatureExtractor.from_pretrained(
        "nvidia/segformer-b5-finetuned-ade-640-640"
    )

    model = SegformerForSemanticSegmentation.from_pretrained(
        "nvidia/segformer-b5-finetuned-ade-640-640"
    )

    model.to(DEVICE)
    model.eval()

    return model, feature_extractor
