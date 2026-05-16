import uvicorn, logging
from fastapi import FastAPI

logger = logging.getLogger(__name__)

def create_application() -> FastAPI:
    application = FastAPI(
        title="TRIP TROP GRAPH BACKEND API", 
        version="0.0.1",
        docs_url=None,
    )
    return application


app = create_application()

@app.get("/")
async def root():
    return "Working, any questions? Problems? Contact Jesus Chacon. [https://www.linkedin.com/in/jesus-chacon-b54b4a223/]"

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)