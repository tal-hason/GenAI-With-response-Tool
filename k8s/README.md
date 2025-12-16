# Kubernetes Deployment Manifests

This directory contains Kubernetes manifests for deploying the GenAI POC application.

## Directory Structure

```
k8s/
├── base/              # Base manifests (vanilla Kubernetes)
│   ├── kustomization.yaml
│   ├── backend/
│   │   ├── kustomization.yaml
│   │   ├── deployment.yaml
│   │   ├── service.yaml
│   │   ├── configmap.yaml
│   │   └── secret.yaml
│   └── frontend/
│       ├── kustomization.yaml
│       ├── deployment.yaml
│       ├── service.yaml
│       └── configmap.yaml
├── openshift/         # OpenShift overlay (Kustomize)
│   ├── kustomization.yaml
│   ├── backend/
│   │   ├── deployment.yaml  # Strategic merge patch
│   │   └── route.yaml
│   └── frontend/
│       ├── deployment.yaml  # Strategic merge patch
│       └── route.yaml
└── README.md
```

This structure follows Kustomize best practices:
- **base/**: Base resources that work for vanilla Kubernetes
- **openshift/**: Overlay that references base and adds OpenShift-specific patches
- **kustomization.yaml**: Kustomize configuration files in each directory

## Prerequisites

- kubectl or oc CLI installed
- Access to a Kubernetes/OpenShift cluster
- Container images built and available in a registry
- Secrets and ConfigMaps configured (see deployment scripts)

## Quick Start

### Vanilla Kubernetes

**Option 1: Using Kustomize (Recommended)**

```bash
# Build and apply using Kustomize
kubectl apply -k k8s/base/

# Or apply individual components
kubectl apply -k k8s/base/backend/
kubectl apply -k k8s/base/frontend/
```

**Option 2: Direct apply (without Kustomize)**

```bash
# Apply base manifests directly
kubectl apply -f k8s/base/backend/
kubectl apply -f k8s/base/frontend/
```

### OpenShift

**Option 1: Using Kustomize (Recommended)**

```bash
# Build and apply using Kustomize (includes base + OpenShift patches + routes)
kubectl apply -k k8s/openshift/

# Or using oc
oc apply -k k8s/openshift/
```

**Option 2: Direct apply (without Kustomize)**

```bash
# Apply base manifests
oc apply -f k8s/base/backend/
oc apply -f k8s/base/frontend/

# Apply OpenShift-specific resources (patches and routes)
oc apply -f k8s/openshift/backend/
oc apply -f k8s/openshift/frontend/
```

## Configuration

### Secrets

Create the backend secrets before deploying:

```bash
kubectl create secret generic genai-poc-backend-secrets \
  --from-literal=GEMINI_API_KEY=your-api-key \
  --from-literal=DATA_SOURCE_URL=https://your-data-source.com/api/endpoint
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

## Building Manifests

You can build and preview the manifests before applying:

```bash
# Build base manifests
kubectl kustomize k8s/base/

# Build OpenShift manifests (includes base + patches + routes)
kubectl kustomize k8s/openshift/

# Preview with specific namespace
kubectl kustomize k8s/base/ | kubectl apply --dry-run=client -f -
```

## See Also

- [Deployment Guide](../../docs/DEPLOYMENT.md)
- [Environment Setup Guide](../../docs/ENVIRONMENT_SETUP.md)
- [Kustomize Documentation](https://kustomize.io/)

