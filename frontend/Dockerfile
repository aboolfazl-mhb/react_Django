FROM node:lts-slim

WORKDIR /usr/src/app

# Set environment variable
COPY . .
RUN npm install --force

CMD [ "npm", "start" ]