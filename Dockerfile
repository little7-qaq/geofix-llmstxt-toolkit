FROM node:22-alpine
WORKDIR /app
COPY package.json ./
COPY geofix-check.mjs mcp-server.mjs ./
USER node
ENTRYPOINT ["node", "mcp-server.mjs"]
