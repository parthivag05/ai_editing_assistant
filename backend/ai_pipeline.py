import asyncio
from moviepy.editor import VideoFileClip


def analyze_prompt(prompt: str):
    p = prompt.lower()
    return {
        "trim": "trim" in p or "10" in p,
        "reel": "reel" in p or "instagram" in p,
        "short": "short" in p,
    }


async def run_pipeline(input_path, output_path, prompt, send_log):
    actions = analyze_prompt(prompt)

    await send_log("PROGRESS:5|🔍 Analyzing video")
    await asyncio.sleep(1)

    await send_log("PROGRESS:30|🎬 Auto editing")
    clip = VideoFileClip(input_path)

    # duration logic
    duration = min(10, clip.duration) if actions["trim"] else min(30, clip.duration)
    edited = clip.subclip(0, duration)

    # vertical reel conversion
    if actions["reel"]:
        edited = (
            edited.resize(height=1280)
            .crop(x_center=edited.w / 2, width=720)
        )

    edited.write_videofile(
        output_path,
        codec="libx264",
        audio_codec="aac",
        logger=None
    )

    await send_log("PROGRESS:100|✅ Editing complete")
