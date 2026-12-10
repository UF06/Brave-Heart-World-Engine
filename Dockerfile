FROM node:22-bookworm-slim
WORKDIR /app
COPY --chown=node:node . .
USER node
ENV HOST=0.0.0.0 PORT=5173
EXPOSE 5173
CMD ["node","server.mjs"]
