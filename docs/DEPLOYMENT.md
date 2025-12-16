# Production Deployment Guide

This guide provides step-by-step instructions for deploying the GenAI POC application to production environments.

## Prerequisites

### Required Tools

- **kubectl** (for vanilla Kubernetes) or **oc** (for OpenShift)
- **Docker** or **Podman** for building container images
- Access to a container registry (Docker Hub, Quay.io, etc.)
- Access to a Kubernetes/OpenShift cluster
- Appropriate cluster permissions (create deployments, services, secrets, etc.)

### Required Information

- Gemini API key
- Notification service URL (if using legacy mode)
- Container registry URL and credentials
- Target namespace/project name

## Pre-Deployment Checklist

- [ ] Container images built and pushed to registry
- [ ] Secrets created with required values
- [ ] ConfigMaps configured (or using defaults)
- [ ] Target namespace/project exists
- [ ] Cluster access verified
- [ ] Resource quotas checked (if applicable)

## Step 1: Build Container Images

### Build Images

```bash
# Build both backend and frontend images
./scripts/build-containers.sh

# Or build individually
cd backend
podman build -f Containerfile -t genai-poc-backend:latest .

cd ../frontend
podman build -f Containerfile -t genai-poc-frontend:latest .
```

### Tag for Registry

```bash
# Replace with your registry URL
REGISTRY=quay.io/your-username/
VERSION=$(git rev-parse --short HEAD)

podman tag genai-poc-backend:latest ${REGISTRY}genai-poc-backend:${VERSION}
podman tag genai-poc-frontend:latest ${REGISTRY}genai-poc-frontend:${VERSION}
```

### Push to Registry

```bash
# Login to registry first
podman login quay.io

# Push images
REGISTRY=quay.io/your-username/
VERSION=$(git rev-parse --short HEAD)

podman push ${REGISTRY}genai-poc-backend:${VERSION}
podman push ${REGISTRY}genai-poc-frontend:${VERSION}
```

## Step 2: Environment Setup

### Create Secrets

**Backend Secrets:**

```bash
# Note: DATA_SOURCE_URL must include the full endpoint path (e.g., /notifications)
kubectl create secret generic genai-poc-backend-secrets \
  --from-literal=GEMINI_API_KEY=your-api-key-here \
  --from-literal=DATA_SOURCE_URL=https://your-data-source.com/api/endpoint \
  --namespace=your-namespace
```

**For OpenShift:**

```bash
# Note: DATA_SOURCE_URL must include the full endpoint path (e.g., /notifications)
oc create secret generic genai-poc-backend-secrets \
  --from-literal=GEMINI_API_KEY=your-api-key-here \
  --from-literal=DATA_SOURCE_URL=https://your-data-source.com/api/endpoint \
  -n your-project
```

### Update ConfigMaps (Optional)

Edit `k8s/base/backend/configmap.yaml` and `k8s/base/frontend/configmap.yaml` if you need custom configuration, then apply:

```bash
kubectl apply -f k8s/base/backend/configmap.yaml
kubectl apply -f k8s/base/frontend/configmap.yaml
```

## Step 3: Update Image References

Update the deployment manifests to use your registry images:

```bash
# Edit k8s/base/backend/deployment.yaml
# Change: image: genai-poc-backend:latest
# To: image: quay.io/your-username/genai-poc-backend:latest

# Edit k8s/base/frontend/deployment.yaml
# Change: image: genai-poc-frontend:latest
# To: image: quay.io/your-username/genai-poc-frontend:latest
```

## Step 4: Deploy to Kubernetes

### Vanilla Kubernetes

```bash
# Create namespace (if needed)
kubectl create namespace genai-poc

# Deploy using script
./scripts/deploy-k8s.sh genai-poc

# Or deploy manually
kubectl apply -f k8s/base/backend/ -n genai-poc
kubectl apply -f k8s/base/frontend/ -n genai-poc
```

### OpenShift

```bash
# Create project (if needed)
oc new-project genai-poc

# Deploy using script
./scripts/deploy-openshift.sh genai-poc

# Or deploy manually
oc apply -f k8s/base/backend/ -n genai-poc
oc apply -f k8s/base/frontend/ -n genai-poc
oc apply -f k8s/openshift/backend/ -n genai-poc
oc apply -f k8s/openshift/frontend/ -n genai-poc
```

## Step 5: Verify Deployment

### Check Pod Status

```bash
# Kubernetes
kubectl get pods -n genai-poc

# OpenShift
oc get pods -n genai-poc
```

All pods should be in `Running` state with `READY` status.

### Check Services

```bash
# Kubernetes
kubectl get services -n genai-poc

# OpenShift
oc get services -n genai-poc
oc get routes -n genai-poc
```

### Test Health Endpoints

```bash
# Backend health
kubectl port-forward -n genai-poc svc/genai-poc-backend 3000:3000
curl http://localhost:3000/health

# Frontend health
kubectl port-forward -n genai-poc svc/genai-poc-frontend 8080:80
curl http://localhost:8080/health
```

### Check Logs

```bash
# Backend logs
kubectl logs -n genai-poc -l app=genai-poc-backend --tail=50

# Frontend logs
kubectl logs -n genai-poc -l app=genai-poc-frontend --tail=50
```

## Step 6: Access the Application

### OpenShift Routes

```bash
# Get frontend route URL
oc get route genai-poc-frontend -n genai-poc -o jsonpath='{.spec.host}'

# Open in browser
# https://genai-poc-frontend-genai-poc.apps.your-cluster.com
```

### Kubernetes (Ingress)

If you have an Ingress controller configured, create an Ingress resource or use port-forwarding:

```bash
# Port forward to frontend
kubectl port-forward -n genai-poc svc/genai-poc-frontend 8080:80

# Access at http://localhost:8080
```

## Post-Deployment Verification

### Functional Tests

1. **Health Check:**
   ```bash
   curl https://your-frontend-url/health
   curl https://your-backend-url/health
   ```

2. **Metrics Endpoint:**
   ```bash
   curl https://your-backend-url/metrics
   ```

3. **API Test:**
   ```bash
   curl -X POST https://your-backend-url/api/generate \
     -H "Content-Type: application/json" \
     -d '{"template": "executive", "inputData": [{"test": "data"}]}'
   ```

## Troubleshooting

### Pods Not Starting

**Check pod events:**
```bash
kubectl describe pod <pod-name> -n genai-poc
```

**Common issues:**
- Image pull errors: Check registry credentials and image path
- Resource limits: Check if resources are available
- ConfigMap/Secret missing: Verify secrets and configmaps exist

### Application Errors

**Check logs:**
```bash
kubectl logs <pod-name> -n genai-poc
```

**Common issues:**
- Missing environment variables: Check ConfigMap and Secret
- API key invalid: Verify GEMINI_API_KEY in secret
- Service URL incorrect: Check NOTIFICATION_SERVICE_URL

### Health Check Failing

**Check health endpoint directly:**
```bash
kubectl exec -it <pod-name> -n genai-poc -- curl http://localhost:3000/health
```

**Review health check configuration:**
- Verify liveness/readiness probe paths
- Check probe timeouts and intervals
- Ensure health endpoint is accessible

## Rollback Procedures

### Rollback Deployment

```bash
# Kubernetes
kubectl rollout undo deployment/genai-poc-backend -n genai-poc
kubectl rollout undo deployment/genai-poc-frontend -n genai-poc

# OpenShift
oc rollout undo deployment/genai-poc-backend -n genai-poc
oc rollout undo deployment/genai-poc-frontend -n genai-poc
```

### Rollback to Specific Revision

```bash
# List revisions
kubectl rollout history deployment/genai-poc-backend -n genai-poc

# Rollback to specific revision
kubectl rollout undo deployment/genai-poc-backend --to-revision=2 -n genai-poc
```

## Scaling Guidelines

### Horizontal Scaling

```bash
# Scale backend
kubectl scale deployment/genai-poc-backend --replicas=3 -n genai-poc

# Scale frontend
kubectl scale deployment/genai-poc-frontend --replicas=3 -n genai-poc
```

### Resource Adjustments

Edit deployment manifests to adjust resource requests/limits:

```yaml
resources:
  requests:
    memory: "512Mi"
    cpu: "200m"
  limits:
    memory: "1Gi"
    cpu: "1000m"
```

## Maintenance

### Update Images

```bash
# Build new images
./scripts/build-containers.sh

# Push to registry
./scripts/push-containers.sh

# Update deployment
kubectl set image deployment/genai-poc-backend \
  backend=quay.io/your-username/genai-poc-backend:new-version \
  -n genai-poc
```

### Update Configuration

```bash
# Update ConfigMap
kubectl apply -f k8s/base/backend/configmap.yaml -n genai-poc

# Restart pods to pick up changes
kubectl rollout restart deployment/genai-poc-backend -n genai-poc
```

## Security Considerations

- Secrets should be managed via external secret management (e.g., Sealed Secrets, Vault)
- Use image pull secrets for private registries
- Enable network policies to restrict traffic
- Regularly update base images for security patches
- Use non-root users (already configured in Containerfiles)
- Enable TLS for external routes

## See Also

- [Environment Setup Guide](ENVIRONMENT_SETUP.md)
- [Monitoring Guide](MONITORING.md)
- [Kubernetes Manifests README](../../k8s/README.md)

