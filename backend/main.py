import os
import logging
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from groq import Groq
from dotenv import load_dotenv

from PyPDF2 import PdfReader
import docx

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

client = Groq(api_key=os.getenv("GROQ_API_KEY"))


# ---------- Helpers ----------

def extract_text_from_pdf(file: UploadFile) -> str:
    reader = PdfReader(file.file)
    text = ""
    for page in reader.pages:
        text += page.extract_text() or ""
    return text


def extract_text_from_docx(file: UploadFile) -> str:
    document = docx.Document(file.file)
    return "\n".join(p.text for p in document.paragraphs)


def extract_text_from_txt(file: UploadFile) -> str:
    return file.file.read().decode("utf-8", errors="ignore")


# ---------- Chat Endpoint ----------

@app.post("/chat")
async def chat_with_groq(
    message: str = Form(""),
    file: UploadFile | None = File(None)
):
    try:
        file_text = ""

        if file:
            filename = file.filename.lower()

            if filename.endswith(".pdf"):
                file_text = extract_text_from_pdf(file)

            elif filename.endswith(".docx"):
                file_text = extract_text_from_docx(file)

            elif filename.endswith(".txt"):
                file_text = extract_text_from_txt(file)

            elif file.content_type.startswith("image/"):
                file_text = "User uploaded an image. Describe or analyze it."

            else:
                raise HTTPException(
                    status_code=400,
                    detail="Unsupported file type"
                )

        # 🔥 Final prompt sent to Groq
        final_prompt = f"""
You are JARVIS, an intelligent AI assistant.

User message:
{message}

{"Document/Image content:" if file_text else ""}
{file_text}

Respond helpfully and clearly.
"""

        completion = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": final_prompt}],
            temperature=0.7,
            max_tokens=1024,
        )

        return {
            "response": completion.choices[0].message.content
        }

    except Exception as e:
        logging.error(f"❌ Groq Error: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail="Groq API is currently unavailable."
        )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
