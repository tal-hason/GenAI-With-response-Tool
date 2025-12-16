#!/bin/bash

# Push script for container images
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

if [ -z "$REGISTRY" ]; then
    echo "Error: REGISTRY environment variable is required"
    echo "Example: REGISTRY=quay.io/username/ ./scripts/push-containers.sh"
    exit 1
fi

# Push backend
echo "Pushing backend container..."
$RUNTIME push ${REGISTRY}${IMAGE_PREFIX}-backend:${VERSION}
$RUNTIME push ${REGISTRY}${IMAGE_PREFIX}-backend:latest

# Push frontend
echo "Pushing frontend container..."
$RUNTIME push ${REGISTRY}${IMAGE_PREFIX}-frontend:${VERSION}
$RUNTIME push ${REGISTRY}${IMAGE_PREFIX}-frontend:latest

echo "Push complete!"

