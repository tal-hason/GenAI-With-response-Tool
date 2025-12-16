# Kubernetes Deployment Manifests

This directory contains Kubernetes manifests for deploying the GenAI POC application.

## Directory Structure

```
k8s/
├── base/              # Base manifests (vanilla Kubernetes)
│   ├── backend/
│   │   ├── deployment.yaml
│   │   ├── service.yaml
│   │   ├── configmap.yaml
│   │   └── secret.yaml
│   └── frontend/
│       ├── deployment.yaml
│       ├── service.yaml
│       └── configmap.yaml
├── openshift/         # OpenShift-specific overrides
│   ├── backend/
│   │   ├── deployment.yaml
│   │   └── route.yaml
│   └── frontend/
│       ├── deployment.yaml
│       └── route.yaml
└── README.md
```

## Prerequisites

- kubectl or oc CLI installed
- Access to a Kubernetes/OpenShift cluster
- Container images built and available in a registry
- Secrets and ConfigMaps configured (see deployment scripts)

## Quick Start

### Vanilla Kubernetes

```bash
# Apply base manifests
kubectl apply -f k8s/base/backend/
kubectl apply -f k8s/base/frontend/
```

### OpenShift

```bash
# Apply base manifests
oc apply -f k8s/base/backend/
oc apply -f k8s/base/frontend/

# Apply OpenShift-specific resources
oc apply -f k8s/openshift/backend/
oc apply -f k8s/openshift/frontend/
```

## Configuration

### Secrets

Create the backend secrets before deploying:

```bash
kubectl create secret generic genai-poc-backend-secrets \
  --from-literal=GEMINI_API_KEY=your-api-key \
  --from-literal=NOTIFICATION_SERVICE_URL=https://your-service.com
```

### ConfigMaps

ConfigMaps are included in the manifests but can be customized:

```bash
# Edit configmap.yaml or create custom one
kubectl apply -f k8s/base/backend/configmap.yaml
kubectl apply -f k8s/base/frontend/configmap.yaml
```

## Deployment Order

1. Create namespace (if needed)
2. Create Secrets
3. Create ConfigMaps
4. Deploy backend (Deployment, Service)
5. Deploy frontend (Deployment, Service)
6. Create Routes (OpenShift only)

## See Also

- [Deployment Guide](../../docs/DEPLOYMENT.md)
- [Environment Setup Guide](../../docs/ENVIRONMENT_SETUP.md)

