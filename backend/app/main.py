import os
import shutil
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from typing import List, Dict
import uvicorn
import io
from app.core.adapters.yolo import YOLOAdapter
from app.core.exporter.yolo import YOLOExporter
from app.database.models import AnnotationType

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
IMAGE_DIR = f"{UPLOAD_DIR}/images"
os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(f"{UPLOAD_DIR}/models", exist_ok=True)
os.makedirs(IMAGE_DIR, exist_ok=True)

adapter = YOLOAdapter()
# Store accepted annotations in memory for the MVP: {filename: List[annotations]}
accepted_annotations: Dict[str, List[dict]] = {}

@app.post("/upload-model")
async def upload_model(file: UploadFile = File(...)):
    try:
        print(f"📥 Recebendo modelo: {file.filename}")
        path = os.path.join(UPLOAD_DIR, "models", file.filename)
        
        with open(path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        print(f"💾 Modelo salvo em: {path}")
        
        # Tenta carregar o modelo
        adapter.load(path)
        
        print(f"✅ Modelo {file.filename} carregado com sucesso!")
        return {"status": "Model loaded", "filename": file.filename}
    except Exception as e:
        print(f"❌ ERRO ao carregar modelo: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Erro ao carregar modelo: {str(e)}")

@app.post("/detect")
async def detect(file: UploadFile = File(...), confidence: float = Form(0.25)):
    # Save image if it doesn't exist
    path = os.path.join(IMAGE_DIR, file.filename)
    if not os.path.exists(path):
        with open(path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    
    # Simple inference
    result_data = adapter.predict(path)
    
    # Filter by confidence (if applicable)
    filtered = [r for r in result_data["annotations"] if r["confidence"] >= confidence]
    
    return {
        "filename": file.filename,
        "annotations": filtered,
        "type": result_data["type"]
    }

@app.post("/save-annotations")
async def save_annotations(filename: str = Form(...), annotations: str = Form(...)):
    import json
    try:
        ann_list = json.loads(annotations)
        accepted_annotations[filename] = ann_list
        return {"status": "Annotations saved", "count": len(ann_list)}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/export")
async def export_dataset():
    if not accepted_annotations:
        raise HTTPException(status_code=400, detail="No annotations to export")
    
    zip_io = YOLOExporter.create_zip(IMAGE_DIR, accepted_annotations)
    
    return StreamingResponse(
        zip_io,
        media_type="application/x-zip-compressed",
        headers={"Content-Disposition": "attachment; filename=dataset_export.zip"}
    )

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
