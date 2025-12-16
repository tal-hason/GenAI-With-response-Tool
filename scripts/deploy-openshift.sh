#!/bin/bash

# Deploy to OpenShift
# Usage: ./scripts/deploy-openshift.sh [namespace]

set -e

NAMESPACE=${1:-genai-poc}
OC=${OC:-oc}

echo "Deploying to OpenShift namespace: $NAMESPACE"

# Check if namespace exists, create if not
if ! $OC get project "$NAMESPACE" &> /dev/null; then
    echo "Creating project: $NAMESPACE"
    $OC new-project "$NAMESPACE"
fi

# Check if Kustomize is available (kubectl/oc 1.14+)
if $OC version --client 2>/dev/null | grep -q "v1.1[4-9]\|v[2-9]"; then
    echo "Using Kustomize for deployment..."
    # Apply OpenShift overlay (includes base + patches + routes)
    $OC apply -k k8s/openshift/ -n "$NAMESPACE"
else
    echo "Using direct apply (Kustomize not available)..."
    # Apply backend resources
    echo "Deploying backend..."
    $OC apply -f k8s/base/backend/ -n "$NAMESPACE"
    
    # Apply frontend resources
    echo "Deploying frontend..."
    $OC apply -f k8s/base/frontend/ -n "$NAMESPACE"
    
    # Apply OpenShift-specific resources
    echo "Deploying OpenShift routes..."
    $OC apply -f k8s/openshift/backend/ -n "$NAMESPACE"
    $OC apply -f k8s/openshift/frontend/ -n "$NAMESPACE"
fi

# Wait for deployments
echo "Waiting for deployments to be ready..."
$OC wait --for=condition=available --timeout=300s deployment/genai-poc-backend -n "$NAMESPACE" || true
$OC wait --for=condition=available --timeout=300s deployment/genai-poc-frontend -n "$NAMESPACE" || true

# Verify deployment status
echo ""
echo "Deployment status:"
$OC get deployments -n "$NAMESPACE" | grep genai-poc
$OC get services -n "$NAMESPACE" | grep genai-poc
$OC get routes -n "$NAMESPACE" | grep genai-poc
$OC get pods -n "$NAMESPACE" | grep genai-poc

# Get route URLs
echo ""
echo "Route URLs:"
$OC get route genai-poc-frontend -n "$NAMESPACE" -o jsonpath='{.spec.host}' && echo ""
$OC get route genai-poc-backend -n "$NAMESPACE" -o jsonpath='{.spec.host}' 2>/dev/null && echo "" || echo "Backend route not exposed (optional)"

echo ""
echo "Deployment complete!"

