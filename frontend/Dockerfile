# Local development only. On AWS the built files will be served from S3.
FROM node:24-slim

WORKDIR /app

# Copy only the package lists first, then install the packages.
COPY package.json package-lock.json ./
RUN npm ci

# Copy the rest of the code.
COPY . .

# --host lets us reach the dev server from outside the container.
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
