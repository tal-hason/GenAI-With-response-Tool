#!/bin/bash

# Deploy to vanilla Kubernetes
# Usage: ./scripts/deploy-k8s.sh [namespace]

set -e

NAMESPACE=${1:-default}
KUBECTL=${KUBECTL:-kubectl}

echo "Deploying to Kubernetes namespace: $NAMESPACE"

# Check if namespace exists, create if not
if ! $KUBECTL get namespace "$NAMESPACE" &> /dev/null; then
    echo "Creating namespace: $NAMESPACE"
    $KUBECTL create namespace "$NAMESPACE"
fi

# Check if Kustomize is available (kubectl 1.14+)
if $KUBECTL version --client --short 2>/dev/null | grep -q "v1.1[4-9]\|v[2-9]"; then
    echo "Using Kustomize for deployment..."
    # Update namespace in kustomization if needed
    $KUBECTL apply -k k8s/base/ -n "$NAMESPACE"
else
    echo "Using direct apply (Kustomize not available)..."
    # Apply backend resources
    echo "Deploying backend..."
    $KUBECTL apply -f k8s/base/backend/ -n "$NAMESPACE"
    
    # Apply frontend resources
    echo "Deploying frontend..."
    $KUBECTL apply -f k8s/base/frontend/ -n "$NAMESPACE"
fi

# Wait for deployments
echo "Waiting for deployments to be ready..."
$KUBECTL wait --for=condition=available --timeout=300s deployment/genai-poc-backend -n "$NAMESPACE" || true
$KUBECTL wait --for=condition=available --timeout=300s deployment/genai-poc-frontend -n "$NAMESPACE" || true

# Verify deployment status
echo ""
echo "Deployment status:"
$KUBECTL get deployments -n "$NAMESPACE" | grep genai-poc
$KUBECTL get services -n "$NAMESPACE" | grep genai-poc
$KUBECTL get pods -n "$NAMESPACE" | grep genai-poc

echo ""
echo "Deployment complete!"
echo "Backend service: genai-poc-backend:3000"
echo "Frontend service: genai-poc-frontend:80"

