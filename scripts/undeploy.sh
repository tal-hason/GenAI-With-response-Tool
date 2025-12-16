#!/bin/bash

# Undeploy from Kubernetes/OpenShift
# Usage: ./scripts/undeploy.sh [namespace] [k8s|openshift]

set -e

NAMESPACE=${1:-default}
PLATFORM=${2:-k8s}

if [ "$PLATFORM" = "openshift" ]; then
    CMD=${OC:-oc}
    echo "Undeploying from OpenShift namespace: $NAMESPACE"
else
    CMD=${KUBECTL:-kubectl}
    echo "Undeploying from Kubernetes namespace: $NAMESPACE"
fi

# Delete OpenShift routes first (if OpenShift)
if [ "$PLATFORM" = "openshift" ]; then
    echo "Deleting OpenShift routes..."
    $CMD delete -f k8s/openshift/backend/route.yaml -n "$NAMESPACE" 2>/dev/null || true
    $CMD delete -f k8s/openshift/frontend/route.yaml -n "$NAMESPACE" 2>/dev/null || true
fi

# Delete frontend resources
echo "Deleting frontend..."
$CMD delete -f k8s/base/frontend/ -n "$NAMESPACE" 2>/dev/null || true

# Delete backend resources
echo "Deleting backend..."
$CMD delete -f k8s/base/backend/ -n "$NAMESPACE" 2>/dev/null || true

echo "Undeployment complete!"

