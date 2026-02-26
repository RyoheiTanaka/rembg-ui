import io
import os
import zipfile
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, Response, StreamingResponse
from fastapi.staticfiles import StaticFiles
from rembg import new_session, remove

load_dotenv()

PORT = int(os.getenv("PORT", "8080"))
HOST = os.getenv("HOST", "127.0.0.1")

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/static", StaticFiles(directory="static"), name="static")

MODELS = [
    "birefnet-general",
    "birefnet-general-lite",
    "birefnet-portrait",
    "isnet-anime",
    "isnet-general-use",
    "u2net",
    "u2net_human_seg",
    "silueta",
]

sessions: dict = {}


def get_session(model: str):
    if model not in sessions:
        sessions[model] = new_session(model)
    return sessions[model]


def process_image(
    input_data: bytes,
    model: str,
    alpha_matting: bool,
    alpha_matting_fg: int,
    alpha_matting_bg: int,
    alpha_matting_erode: int,
    only_mask: bool,
) -> bytes:
    return remove(
        input_data,
        session=get_session(model),
        alpha_matting=alpha_matting,
        alpha_matting_foreground_threshold=alpha_matting_fg,
        alpha_matting_background_threshold=alpha_matting_bg,
        alpha_matting_erode_size=alpha_matting_erode,
        only_mask=only_mask,
    )


@app.get("/")
def index():
    return FileResponse("static/index.html")


@app.get("/config")
def config():
    return {"api_url": f"http://{HOST}:{PORT}"}


@app.get("/models")
def list_models():
    return MODELS


@app.post("/remove-bg")
async def remove_bg(
    file: UploadFile = File(...),
    model: str = Form("birefnet-general"),
    alpha_matting: bool = Form(False),
    alpha_matting_fg: int = Form(240),
    alpha_matting_bg: int = Form(10),
    alpha_matting_erode: int = Form(10),
    only_mask: bool = Form(False),
):
    input_data = await file.read()
    output_data = process_image(
        input_data, model, alpha_matting,
        alpha_matting_fg, alpha_matting_bg, alpha_matting_erode, only_mask,
    )
    return Response(content=output_data, media_type="image/png")


@app.post("/remove-bg-batch")
async def remove_bg_batch(
    files: list[UploadFile] = File(...),
    model: str = Form("birefnet-general"),
    alpha_matting: bool = Form(False),
    alpha_matting_fg: int = Form(240),
    alpha_matting_bg: int = Form(10),
    alpha_matting_erode: int = Form(10),
    only_mask: bool = Form(False),
):
    zip_buffer = io.BytesIO()
    with zipfile.ZipFile(zip_buffer, "w", zipfile.ZIP_DEFLATED) as zf:
        for file in files:
            input_data = await file.read()
            output_data = process_image(
                input_data, model, alpha_matting,
                alpha_matting_fg, alpha_matting_bg, alpha_matting_erode, only_mask,
            )
            out_name = Path(file.filename).stem + "_rembg.png"
            zf.writestr(out_name, output_data)

    zip_buffer.seek(0)
    return StreamingResponse(
        zip_buffer,
        media_type="application/zip",
        headers={"Content-Disposition": "attachment; filename=rembg_output.zip"},
    )
