FROM node:20-alpine

WORKDIR /app

ARG BUILD_NUMBER=local
ARG GIT_COMMIT=local

ENV BUILD_NUMBER=$BUILD_NUMBER
ENV GIT_COMMIT=$GIT_COMMIT
ENV PORT=5000

COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

EXPOSE 5000

CMD ["node", "server.js"]
