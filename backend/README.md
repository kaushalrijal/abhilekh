# OCR & Embeddings API

A FastAPI backend providing Nepali OCR and multilingual text embedding services.

## Prerequisites

- Python 3.10 or higher
- Tesseract OCR with Nepali language pack installed
- Poppler (for PDF processing)

### Install Tesseract & Poppler (macOS)

```bash
brew install tesseract
brew install tesseract-lang  # Includes Nepali (nep) language pack
brew install poppler          # Required for PDF processing
```

### Install Tesseract & Poppler (Linux - Ubuntu/Debian)

```bash
sudo apt-get update
sudo apt-get install tesseract-ocr tesseract-ocr-nep poppler-utils
```

### Verify Installation

```bash
# Check Tesseract
tesseract --list-langs
# Should show 'nep' and 'eng' in the list

# Check Poppler
pdftoppm -v
# Should show version info
```

## Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Activate virtual environment:**
   ```bash
   source env/bin/activate
   ```

3. **Install Python dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

   Note: First run will download the embedding model (~420MB). This may take a few minutes.

## Run the Server

```bash
python app.py
```

Or using uvicorn directly:

```bash
uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at: `http://localhost:8000`

## API Documentation

Once the server is running, visit:
- **Interactive API docs:** http://localhost:8000/docs
- **Alternative docs:** http://localhost:8000/redoc

## API Endpoints

### 1. Health Check

```bash
GET /
```

Returns API status and available endpoints.

### 2. OCR Endpoint

```bash
POST /ocr
```

Extract text from images or PDFs using Tesseract OCR with Nepali and English language support.

**Request:**
- Method: POST
- Content-Type: multipart/form-data
- Body: file (image or PDF)

**Supported formats:** JPG, JPEG, PNG, PDF, TIFF, BMP

**Example using curl:**

```bash
curl -X POST "http://localhost:8000/ocr" \
  -H "accept: application/json" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@/path/to/your/nepali-document.jpg"
```

**Response:**

```json
{
  "text": "extracted nepali text here"
}
```

### 3. Embeddings Endpoint

```bash
POST /embeddings
```

Generate vector embeddings for text using multilingual model.

**Request:**
- Method: POST
- Content-Type: application/json
- Body:

```json
{
  "texts": ["नमस्ते", "hello world"]
}
```

**Example using curl:**

```bash
curl -X POST "http://localhost:8000/embeddings" \
  -H "accept: application/json" \
  -H "Content-Type: application/json" \
  -d '{
    "texts": ["नमस्ते", "hello world"]
  }'
```

**Response:**

```json
{
  "embeddings": [
    [0.123, -0.456, 0.789, ...],
    [0.234, -0.567, 0.890, ...]
  ]
}
```

Each embedding is a 384-dimensional vector (list of 384 floats).

## Testing

### Test OCR with a sample image:

```bash
# Create a test image with Nepali text or use an existing one
curl -X POST "http://localhost:8000/ocr" \
  -F "file=@test-image.jpg"
```

### Test Embeddings:

```bash
curl -X POST "http://localhost:8000/embeddings" \
  -H "Content-Type: application/json" \
  -d '{"texts": ["नमस्ते", "स्वागत छ"]}'
```

## Project Structure

```
backend/
├── app.py              # Main FastAPI application
├── requirements.txt    # Python dependencies
├── README.md          # This file
└── env/               # Virtual environment (not in git)
```

## Technical Details

- **OCR Engine:** Tesseract with Nepali + English language packs (nep+eng)
- **OCR Mode:** --psm 6 (Assume a single uniform block of text)
- **PDF Processing:** Poppler (via pdf2image)
- **Embedding Model:** sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2
- **Embedding Dimension:** 384
- **Supported Languages:** Multilingual (115+ languages including Nepali and English)

## Troubleshooting

### "Tesseract not found" error

Make sure Tesseract is installed and in your PATH:

```bash
which tesseract
tesseract --version
```

### "Nepali language not found" error

Install the Nepali language pack:

```bash
# macOS
brew install tesseract-lang

# Linux
sudo apt-get install tesseract-ocr-nep
```

### PDF processing errors

Make sure Poppler is installed:

```bash
# macOS
brew install poppler

# Linux
sudo apt-get install poppler-utils
```

### Port already in use

Change the port in [app.py](app.py) or when running uvicorn:

```bash
uvicorn app:app --port 8001
```

### Model download issues

The sentence-transformers model is downloaded on first use. Ensure you have:
- Stable internet connection
- At least 1GB free disk space
- Write permissions in the home directory

## Production Considerations

For production deployment:

1. Set specific CORS origins in [app.py](app.py#L19-L25)
2. Add authentication/authorization
3. Implement rate limiting
4. Add request validation and size limits
5. Use environment variables for configuration
6. Set up proper logging
7. Use a production ASGI server (gunicorn + uvicorn)
8. Add monitoring and health checks
