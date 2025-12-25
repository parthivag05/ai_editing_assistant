from fastapi import FastAPI, UploadFile, File, Form, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
import os
import uuid

from ai_pipeline import run_pipeline

app = FastAPI()

# CORS (important for frontend)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = os.path.dirname(__file__)
UPLOAD_DIR = os.path.join(BASE_DIR, "uploads")
OUTPUT_DIR = os.path.join(BASE_DIR, "outputs")

os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(OUTPUT_DIR, exist_ok=True)

active_ws: WebSocket | None = None


@app.websocket("/ws")
async def websocket_endpoint(ws: WebSocket):
    global active_ws
    await ws.accept()
    active_ws = ws
    await ws.send_text("[AI] System ready.")
    try:
        while True:
            await ws.receive_text()
    except:
        active_ws = None


@app.post("/process")
async def process_video(
    video: UploadFile = File(...),
    prompt: str = Form(...)
):
    uid = str(uuid.uuid4())
    input_path = os.path.join(UPLOAD_DIR, f"{uid}_{video.filename}")
    output_path = os.path.join(OUTPUT_DIR, f"{uid}_output.mp4")

    with open(input_path, "wb") as f:
        f.write(await video.read())

    async def send_log(msg: str):
        if active_ws:
            await active_ws.send_text(msg)

    await run_pipeline(
        input_path=input_path,
        output_path=output_path,
        prompt=prompt,
        send_log=send_log
    )

    return {
        "video": f"/outputs/{os.path.basename(output_path)}"
    }


# serve output videos
app.mount("/outputs", StaticFiles(directory=OUTPUT_DIR), name="outputs")

# serve frontend
@app.get("/")
def serve_frontend():
    return FileResponse("../frontend/index.html")
