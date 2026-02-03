
import os
import shutil
import uvicorn
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from docling.document_converter import DocumentConverter

app = FastAPI(title="Docling Conversion API")

# Enable CORS so the browser-based frontend can communicate with this local server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize the converter once at startup for better performance
print("Initializing Docling DocumentConverter (this may take a moment)...")
converter = DocumentConverter()
print("Docling Ready!")

@app.post("/convert")
async def convert_pdf(file: UploadFile = File(...)):
    """
    Receives a PDF file, converts it to Markdown using Docling,
    and returns the resulting text.
    """
    if not file.filename.lower().endswith('.pdf'):
        raise HTTPException(status_code=400, detail="File must be a PDF")
    
    # Save the uploaded file to a temporary location
    temp_path = f"temp_{file.filename}"
    try:
        with open(temp_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        print(f"Converting: {file.filename}...")
        
        # Perform the conversion using Docling
        result = converter.convert(temp_path)
        markdown_output = result.document.export_to_markdown()
        
        print(f"Successfully converted {file.filename}")
        return {"markdown": markdown_output}
        
    except Exception as e:
        print(f"Error converting file: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        # Clean up the temporary file
        if os.path.exists(temp_path):
            os.remove(temp_path)

if __name__ == "__main__":
    # Run the server on localhost:8000
    uvicorn.run(app, host="127.0.0.1", port=8000)
