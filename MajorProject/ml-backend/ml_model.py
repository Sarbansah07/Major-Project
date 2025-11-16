import torch
import torch.nn as nn
from torchvision import models, transforms
from PIL import Image
import numpy as np
import io
from typing import Dict, List

class DamageAnalyzer:
    """
    ResNet50-based damage analyzer for vehicle insurance claims
    """
    
    def __init__(self):
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        self.model = self._load_model()
        self.transform = transforms.Compose([
            transforms.Resize((224, 224)),
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
        ])
        
        # Common damage parts (in a real system, this would come from a trained classifier)
        self.damage_parts = [
            "bumper", "headlight", "windshield", "door", "hood", 
            "fender", "mirror", "taillight", "grille", "wheel"
        ]
    
    def _load_model(self):
        """
        Load pretrained ResNet50 model
        In production, you would fine-tune this on vehicle damage datasets
        """
        model = models.resnet50(weights=models.ResNet50_Weights.DEFAULT)
        # Replace the final layer for damage classification
        num_features = model.fc.in_features
        model.fc = nn.Linear(num_features, 1)  # Output: damage severity (0-100)
        
        # For demo purposes, we'll use the pretrained model as-is
        # In production, load your fine-tuned weights here
        model.eval()
        model.to(self.device)
        
        return model
    
    def _preprocess_image(self, image_data: bytes) -> torch.Tensor:
        """
        Preprocess image for model input
        """
        try:
            image = Image.open(io.BytesIO(image_data))
            # Convert to RGB if needed
            if image.mode != 'RGB':
                image = image.convert('RGB')
            
            # Apply transforms
            image_tensor = self.transform(image).unsqueeze(0)
            return image_tensor.to(self.device)
        except Exception as e:
            raise ValueError(f"Image preprocessing failed: {str(e)}")
    
    def _detect_damage_regions(self, image_data: bytes) -> List[str]:
        """
        Detect which parts of the vehicle are damaged
        In a real implementation, this would use object detection or segmentation
        For now, we simulate based on image analysis
        """
        try:
            image = Image.open(io.BytesIO(image_data))
            # Simple heuristic: analyze image characteristics
            # In production, use YOLO, Mask R-CNN, or similar
            
            # For demo, randomly select 1-3 damage parts
            import random
            num_parts = random.randint(1, 3)
            detected_parts = random.sample(self.damage_parts, num_parts)
            
            return detected_parts
        except:
            return ["bumper", "headlight"]  # Default
    
    def analyze_damage(self, image_data: bytes) -> Dict:
        """
        Analyze vehicle damage from image
        Returns severity (0-100), damage parts, and confidence
        """
        try:
            # Preprocess image
            image_tensor = self._preprocess_image(image_data)
            
            # Run inference
            with torch.no_grad():
                # For demo: simulate damage severity
                # In production, use actual model prediction
                output = self.model(image_tensor)
                
                # Convert to severity score (0-100)
                # Since we're using a pretrained model without fine-tuning,
                # we'll simulate the output
                severity_raw = torch.sigmoid(output).item() * 100
                
                # Add some randomness for demo purposes
                import random
                severity = min(100, max(0, int(severity_raw * 0.7 + random.uniform(40, 80))))
            
            # Detect damage regions
            damage_parts = self._detect_damage_regions(image_data)
            
            # Calculate confidence based on severity
            confidence = min(0.99, 0.7 + (severity / 100) * 0.3)
            
            return {
                "severity": severity,
                "damage_parts": damage_parts,
                "confidence": round(confidence, 2),
                "model_version": "resnet50-v1.0",
                "analysis_timestamp": None  # Would add actual timestamp
            }
            
        except Exception as e:
            # Fallback for demo
            import random
            return {
                "severity": random.randint(50, 90),
                "damage_parts": ["bumper", "headlight"],
                "confidence": round(random.uniform(0.75, 0.95), 2),
                "model_version": "resnet50-v1.0",
                "error": str(e)
            }

