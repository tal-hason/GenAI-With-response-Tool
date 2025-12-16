# Environment Setup Guide

This guide explains how to configure environment variables, ConfigMaps, and Secrets for the GenAI POC application.

## Overview

The application uses two mechanisms for configuration:

1. **ConfigMaps**: Non-sensitive configuration (ports, log levels, etc.)
2. **Secrets**: Sensitive data (API keys, service URLs with credentials)

## Required Environment Variables

### Backend

| Variable | Required | Description | Default |
|----------|----------|-------------|---------|
| `GEMINI_API_KEY` | Yes | Gemini API key | - |
| `DATA_SOURCE_URL` | Yes* | Generic data source URL (must include full endpoint path, e.g., `https://api.example.com/notifications`) | - |
| `DATA_SOURCE_PARAMS` | No* | Query parameters for data source (format: "key1=value1&key2=value2", e.g., "days=7") | - |
| `PORT` | No | Server port | 3000 |
| `GEMINI_MODEL` | No | Gemini model name | gemini-3-pro-preview |
| `LOG_LEVEL` | No | Log level (DEBUG, INFO, WARN, ERROR) | INFO |
| `LOG_FORMAT` | No | Log format (json or text) | text |
| `NODE_ENV` | No | Node environment | production |

*Required only if using generic data source mode (when no inputData or dataSource provided in requests)
*Example: `DATA_SOURCE_URL="https://api.example.com/notifications"`, `DATA_SOURCE_PARAMS="days=7"`

### Frontend

| Variable | Required | Description | Default |
|----------|----------|-------------|---------|
| `VITE_API_URL` | No | Backend API URL | http://localhost:3000 |

## Creating Secrets

### Kubernetes

```bash
# Create backend secrets
kubectl create secret generic genai-poc-backend-secrets \
  --from-literal=GEMINI_API_KEY=your-api-key-here \
  --from-literal=NOTIFICATION_SERVICE_URL=https://your-service.com \
  --namespace=your-namespace

# Verify secret
kubectl get secret genai-poc-backend-secrets -n your-namespace -o yaml
```

### OpenShift

```bash
# Create backend secrets
oc create secret generic genai-poc-backend-secrets \
  --from-literal=GEMINI_API_KEY=your-api-key-here \
  --from-literal=NOTIFICATION_SERVICE_URL=https://your-service.com \
  -n your-project

# Verify secret
oc get secret genai-poc-backend-secrets -n your-project -o yaml
```

### From File

```bash
# Create secret from file
kubectl create secret generic genai-poc-backend-secrets \
  --from-env-file=backend-secrets.env \
  --namespace=your-namespace
```

Where `backend-secrets.env` contains:
```
GEMINI_API_KEY=your-api-key-here
NOTIFICATION_SERVICE_URL=https://your-service.com
```

### Update Existing Secret

```bash
# Update secret
kubectl create secret generic genai-poc-backend-secrets \
  --from-literal=GEMINI_API_KEY=new-api-key \
  --from-literal=NOTIFICATION_SERVICE_URL=https://new-service.com \
  --namespace=your-namespace \
  --dry-run=client -o yaml | kubectl apply -f -
```

## Creating ConfigMaps

### Kubernetes

```bash
# Apply default ConfigMaps
kubectl apply -f k8s/base/backend/configmap.yaml -n your-namespace
kubectl apply -f k8s/base/frontend/configmap.yaml -n your-namespace

# Or create custom ConfigMap
kubectl create configmap genai-poc-backend-config \
  --from-literal=PORT=3000 \
  --from-literal=GEMINI_MODEL=gemini-3-pro-preview \
  --from-literal=LOG_LEVEL=INFO \
  --namespace=your-namespace
```

### From File

```bash
# Create ConfigMap from file
kubectl create configmap genai-poc-backend-config \
  --from-env-file=backend-config.env \
  --namespace=your-namespace
```

Where `backend-config.env` contains:
```
PORT=3000
GEMINI_MODEL=gemini-3-pro-preview
LOG_LEVEL=INFO
```

### Update Existing ConfigMap

```bash
# Edit ConfigMap
kubectl edit configmap genai-poc-backend-config -n your-namespace

# Or apply updated YAML
kubectl apply -f k8s/base/backend/configmap.yaml -n your-namespace

# Restart pods to pick up changes
kubectl rollout restart deployment/genai-poc-backend -n your-namespace
```

## Security Best Practices

### 1. Never Commit Secrets

- Never commit secrets to version control
- Use `.gitignore` to exclude secret files
- Use external secret management tools in production

### 2. Use External Secret Management

For production, consider:

- **Sealed Secrets**: Encrypted secrets that can be committed
- **HashiCorp Vault**: Centralized secret management
- **External Secrets Operator**: Sync secrets from external systems
- **Cloud Provider Secrets**: AWS Secrets Manager, Azure Key Vault, etc.

### 3. Rotate Secrets Regularly

```bash
# Update secret
kubectl create secret generic genai-poc-backend-secrets \
  --from-literal=GEMINI_API_KEY=new-key \
  --namespace=your-namespace \
  --dry-run=client -o yaml | kubectl apply -f -

# Restart pods
kubectl rollout restart deployment/genai-poc-backend -n your-namespace
```

### 4. Use Least Privilege

- Only grant necessary permissions
- Use service accounts with minimal permissions
- Restrict secret access to specific namespaces

### 5. Encrypt Secrets at Rest

- Enable encryption at rest in Kubernetes
- Use encrypted storage for secret backups
- Regularly audit secret access

## Example Configurations

### Development

```yaml
# backend-configmap-dev.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: genai-poc-backend-config
data:
  PORT: "3000"
  GEMINI_MODEL: "gemini-3-pro-preview"
  LOG_LEVEL: "DEBUG"
  LOG_FORMAT: "text"
```

### Production

```yaml
# backend-configmap-prod.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: genai-poc-backend-config
data:
  PORT: "3000"
  GEMINI_MODEL: "gemini-3-pro-preview"
  LOG_LEVEL: "INFO"
  LOG_FORMAT: "json"
```

## Verifying Configuration

### Check Environment Variables in Pod

```bash
# List environment variables
kubectl exec <pod-name> -n your-namespace -- env | grep -E "GEMINI|LOG|PORT"

# Check specific variable (without exposing secret value)
kubectl exec <pod-name> -n your-namespace -- printenv GEMINI_MODEL
```

### Check ConfigMap/Secret Values

```bash
# View ConfigMap
kubectl get configmap genai-poc-backend-config -n your-namespace -o yaml

# View Secret (values are base64 encoded)
kubectl get secret genai-poc-backend-secrets -n your-namespace -o yaml

# Decode secret value
kubectl get secret genai-poc-backend-secrets -n your-namespace \
  -o jsonpath='{.data.GEMINI_API_KEY}' | base64 -d
```

## Troubleshooting

### Pod Not Starting

**Check if secrets/configmaps exist:**
```bash
kubectl get secrets -n your-namespace
kubectl get configmaps -n your-namespace
```

**Check pod events:**
```bash
kubectl describe pod <pod-name> -n your-namespace
```

### Wrong Configuration Values

**Verify ConfigMap/Secret:**
```bash
kubectl get configmap genai-poc-backend-config -n your-namespace -o yaml
kubectl get secret genai-poc-backend-secrets -n your-namespace -o yaml
```

**Restart pods to pick up changes:**
```bash
kubectl rollout restart deployment/genai-poc-backend -n your-namespace
```

### Missing Environment Variables

**Check deployment manifest:**
```bash
kubectl get deployment genai-poc-backend -n your-namespace -o yaml
```

Ensure environment variables are correctly referenced from ConfigMap/Secret.

## See Also

- [Deployment Guide](DEPLOYMENT.md)
- [Kubernetes Secrets Documentation](https://kubernetes.io/docs/concepts/configuration/secret/)
- [Kubernetes ConfigMaps Documentation](https://kubernetes.io/docs/concepts/configuration/configmap/)

