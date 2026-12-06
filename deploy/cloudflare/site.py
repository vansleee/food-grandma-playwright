from fastapi import HTTPException
from fastapi.staticfiles import StaticFiles
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.main import app


class Frontend(StaticFiles):
    """Serve React Router pages on the first visit and after refresh."""

    async def get_response(self, path, scope):
        try:
            return await super().get_response(path, scope)
        except StarletteHTTPException as error:
            if error.status_code != 404 or "." in path.rsplit("/", 1)[-1]:
                raise
            return await super().get_response("index.html", scope)


@app.api_route("/api/{path:path}", methods=["GET", "HEAD"])
def unknown_api(path: str):
    raise HTTPException(status_code=404, detail="Not Found")


app.mount("/management", Frontend(directory="static/management", html=True))
app.mount("/", Frontend(directory="static", html=True))
