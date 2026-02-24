import cv2
import numpy as np
from ultralytics import YOLO
from app.core.adapters.base import BaseModelAdapter
from app.database.models import AnnotationType
from typing import List, Any, Dict

class YOLOAdapter(BaseModelAdapter):
    def __init__(self):
        self.model = None

    def load(self, path: str):
        print(f"🛠️ Inicializando YOLO com o arquivo: {path}")
        self.model = YOLO(path)
        print("🚀 YOLO carregado na memória!")

    def predict(self, image: Any) -> Dict[str, Any]:
        if self.model is None:
            raise ValueError("Model not loaded")
        
        results = self.model.predict(image)
        result = results[0]
        
        # Determine task type (Check Classification and Segmentation explicitly)
        if hasattr(result, 'probs') and result.probs is not None:
            task_type = AnnotationType.CLASSIFICATION
        elif hasattr(result, 'masks') and result.masks is not None:
            task_type = AnnotationType.SEGMENTATION
        else:
            task_type = AnnotationType.DETECTION
            
        print(f"🎯 Tarefa detectada: {task_type.value}")
            
        return {
            "type": task_type.value,
            "annotations": self.format_output(result, task_type)
        }

    def format_output(self, result: Any, task_type: AnnotationType) -> List[dict]:
        annotations = []
        
        if task_type == AnnotationType.DETECTION:
            for box in result.boxes:
                xywhn = box.xywhn[0].tolist()
                annotations.append({
                    "class_id": int(box.cls[0]),
                    "confidence": float(box.conf[0]),
                    "data": {
                        "x_center": xywhn[0], "y_center": xywhn[1],
                        "width": xywhn[2], "height": xywhn[3]
                    }
                })
                
        elif task_type == AnnotationType.SEGMENTATION:
            for i, mask in enumerate(result.masks):
                # Normalized polygons [[x1, y1], [x2, y2], ...]
                poly = mask.xyn[0].tolist() 
                annotations.append({
                    "class_id": int(result.boxes.cls[i]),
                    "confidence": float(result.boxes.conf[i]),
                    "data": {
                        "polygon": poly
                    }
                })
                
        elif task_type == AnnotationType.CLASSIFICATION:
            top1_idx = result.probs.top1
            annotations.append({
                "class_id": int(top1_idx),
                "confidence": float(result.probs.top1conf),
                "data": {
                    "class_name": result.names[top1_idx]
                }
            })
            
        return annotations
