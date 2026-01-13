import torchvision.transforms as T
from PIL import Image

transform = T.Compose([
    T.Resize((520, 520)),
    T.ToTensor(),
    T.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225],
    ),
])

def preprocess(image: Image.Image):
    return transform(image).unsqueeze(0)
