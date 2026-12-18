FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY index.html styles.css app.js studyPlan.js voiceCoach.js scheduleVisualizer.js server.mjs ./
COPY assets ./assets

ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=4174

EXPOSE 4174

CMD ["node", "server.mjs"]
