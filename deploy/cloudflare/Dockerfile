FROM node:22-slim AS web
WORKDIR /web
COPY food-grandma-web/package*.json ./
RUN npm ci
COPY food-grandma-web/index.html food-grandma-web/tsconfig.json food-grandma-web/vite.config.ts ./
COPY food-grandma-web/src ./src
RUN npm run build

FROM node:22-slim AS management
WORKDIR /management
COPY food-grandma-management/package*.json ./
RUN npm ci
COPY food-grandma-management/index.html food-grandma-management/tsconfig.json food-grandma-management/vite.config.ts ./
COPY food-grandma-management/src ./src
RUN npm run build

FROM python:3.12-slim
WORKDIR /app
COPY food-grandma-fastapi/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY food-grandma-fastapi/app ./app
COPY deploy/cloudflare/site.py ./demo_site.py
COPY --from=web /web/dist ./static
COPY --from=management /management/dist ./static/management
ENV PUBLIC_DEMO_MODE=true SEED_DEMO_DATA=true PYTHONUNBUFFERED=1 DATABASE_URL=sqlite:////tmp/food-grandma.db
USER nobody
EXPOSE 8081
CMD ["uvicorn", "demo_site:app", "--host", "0.0.0.0", "--port", "8081", "--no-access-log"]
