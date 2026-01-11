import os
import tempfile
from pathlib import Path
from typing import List

import pytesseract
from PIL import Image
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sentence_transformers import SentenceTransformer
from pdf2image import convert_from_path

# Initialize FastAPI app
app = FastAPI(
    title="OCR & Embeddings API",
    description="API for Nepali OCR and multilingual text embeddings",
    version="1.0.0"
)

# Configure CORS for frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load embedding model on startup (cached for reuse)
embedding_model = None


def get_embedding_model():
    """Lazy load the embedding model"""
    global embedding_model
    if embedding_model is None:
        # embedding_model = SentenceTransformer('sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2')
        embedding_model = SentenceTransformer('sentence-transformers/LaBSE') # better model for nepali and english with higher dimensions

        # embedding_model = SentenceTransformer(
        #     "/Users/mac/Documents/Code/Hackathons/taranga-1.0-software-hackathon__SegFault/backend/LaBSE",
        #     device="cpu"
        # )

    return embedding_model


# Pydantic models for request/response
class EmbeddingRequest(BaseModel):
    texts: List[str]


class EmbeddingResponse(BaseModel):
    embeddings: List[List[float]]


class OCRResponse(BaseModel):
    text: str


@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "status": "ok",
        "message": "OCR & Embeddings API is running",
        "endpoints": {
            "ocr": "POST /ocr",
            "embeddings": "POST /embeddings"
        }
    }


@app.post("/ocr", response_model=OCRResponse)
async def ocr_endpoint(file: UploadFile = File(...)):
    """
    Extract text from an image or PDF using Tesseract OCR with Nepali language support.
    
    Args:
        file: Image file (jpg, png, etc.) or PDF file
    
    Returns:
        JSON with extracted text
    """
    temp_file = None
    temp_dir = None
    
    try:
        # Validate file type
        allowed_extensions = {'.jpg', '.jpeg', '.png', '.pdf', '.tiff', '.bmp'}
        file_ext = Path(file.filename).suffix.lower()
        
        if file_ext not in allowed_extensions:
            raise HTTPException(
                status_code=400,
                detail=f"Unsupported file type. Allowed: {', '.join(allowed_extensions)}"
            )
        
        # Create temporary file
        with tempfile.NamedTemporaryFile(delete=False, suffix=file_ext) as temp:
            temp_file = temp.name
            content = await file.read()
            temp.write(content)
        
        # Process based on file type
        if file_ext == '.pdf':
            # Convert PDF to images
            temp_dir = tempfile.mkdtemp()
            images = convert_from_path(temp_file, output_folder=temp_dir)
            
            # Extract text from all pages
            extracted_texts = []
            for image in images:
                text = pytesseract.image_to_string(
                    image,
                    lang='nep+eng',
                    config='--psm 6'
                )
                extracted_texts.append(text)
            
            final_text = '\n\n'.join(extracted_texts)
        else:
            # Process image directly
            image = Image.open(temp_file)
            final_text = pytesseract.image_to_string(
                image,
                lang='nep+eng',
                config='--psm 6'
            )
        
        return OCRResponse(text=final_text.strip())
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"OCR processing failed: {str(e)}")
    
    finally:
        # Clean up temporary files
        if temp_file and os.path.exists(temp_file):
            try:
                os.unlink(temp_file)
            except Exception:
                pass
        
        if temp_dir and os.path.exists(temp_dir):
            try:
                import shutil
                shutil.rmtree(temp_dir)
            except Exception:
                pass


@app.post("/embeddings", response_model=EmbeddingResponse)
async def embeddings_endpoint(request: EmbeddingRequest):
    """
    Generate embeddings for the provided texts using multilingual model.
    
    Args:
        request: JSON body with list of texts
    
    Returns:
        JSON with list of embeddings (each embedding is a list of floats)
    """
    try:
        if not request.texts:
            raise HTTPException(status_code=400, detail="texts list cannot be empty")
        
        # Load model and generate embeddings
        model = get_embedding_model()
        embeddings = model.encode(request.texts)
        
        # Convert numpy arrays to lists
        embeddings_list = [emb.tolist() for emb in embeddings]
        
        return EmbeddingResponse(embeddings=embeddings_list)
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Embedding generation failed: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
