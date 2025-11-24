from services.pipeline import run_full_pipeline


async def background_run_full_pipeline(version_id: str, local_pdf: str, user_email: str):
    await run_full_pipeline(version_id, local_pdf, user_email)
