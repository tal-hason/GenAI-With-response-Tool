#!/bin/bash

# Build script for container images
# Supports both Docker and Podman

set -e

# Detect container runtime
if command -v podman &> /dev/null; then
    RUNTIME="podman"
elif command -v docker &> /dev/null; then
    RUNTIME="docker"
else
    echo "Error: Neither Docker nor Podman found"
    exit 1
fi

echo "Using container runtime: $RUNTIME"

# Get version from git or use default
VERSION=${VERSION:-$(git rev-parse --short HEAD 2>/dev/null || echo "latest")}
REGISTRY=${REGISTRY:-""}
IMAGE_PREFIX=${IMAGE_PREFIX:-"genai-poc"}

# Build backend
echo "Building backend container..."
cd backend
$RUNTIME build -f Containerfile -t ${REGISTRY}${IMAGE_PREFIX}-backend:${VERSION} .
$RUNTIME tag ${REGISTRY}${IMAGE_PREFIX}-backend:${VERSION} ${REGISTRY}${IMAGE_PREFIX}-backend:latest
cd ..

# Build frontend
echo "Building frontend container..."
cd frontend
$RUNTIME build -f Containerfile -t ${REGISTRY}${IMAGE_PREFIX}-frontend:${VERSION} .
$RUNTIME tag ${REGISTRY}${IMAGE_PREFIX}-frontend:${VERSION} ${REGISTRY}${IMAGE_PREFIX}-frontend:latest
cd ..

echo "Build complete!"
echo "Backend: ${REGISTRY}${IMAGE_PREFIX}-backend:${VERSION}"
echo "Frontend: ${REGISTRY}${IMAGE_PREFIX}-frontend:${VERSION}"

