# Quick Start Guide

Step-by-step guide to get the GenAI POC running locally.

## Prerequisites Check

Before starting, ensure you have:

- ✅ Node.js >= 18.0.0 installed

  ```bash
  node --version
  ```

- ✅ npm or yarn package manager

  ```bash
  npm --version
  ```

- ✅ Gemini API key ([Get one here](https://ai.google.dev/))
- ✅ Access to data source service (or use mock data)

## Step 1: Navigate to Project Directory

```bash
cd /home/thason/Git/Openshift-virtulization/GitLab/release-app/services/insights/GenAI-With-response-Tool
```

## Step 2: Set Up Backend

### 2.1 Install Backend Dependencies

```bash
cd backend
npm install
```

**Expected output**: Dependencies installed successfully

### 2.2 Configure Backend Environment

Create `.env` file in the `backend/` directory:

```bash
cp .env.example .env
```

Edit `.env` file and add your configuration:

```bash
# Edit the .env file
nano .env
# or
vim .env
```

**Required configuration**:

```bash
# Gemini API Configuration (REQUIRED)
GEMINI_API_KEY=your-actual-api-key-here
GEMINI_MODEL=gemini-3-pro-preview

# Server Configuration (optional - defaults provided)
PORT=3000

# Generic Data Source (REQUIRED for generic data source mode - must include full endpoint path)
# Example: https://notification-service.apps.cnv2.engineering.redhat.com/notifications
DATA_SOURCE_URL=https://your-data-source.com/api/endpoint

# Data Source Parameters (optional)
# Query parameters for the data source, format: "key1=value1&key2=value2"
# Example: "days=7" or "days=7&filter=active"
DATA_SOURCE_PARAMS=days=7
```

**Important**: Replace `your-actual-api-key-here` with your real Gemini API key!

### 2.3 Verify Backend Setup

```bash
# Check TypeScript compilation
npm run build

# If successful, you should see:
# dist/ directory created with compiled files
```

## Step 3: Set Up Frontend

### 3.1 Install Frontend Dependencies

Open a **new terminal** (keep backend terminal open):

```bash
cd /home/thason/Git/Openshift-virtulization/GitLab/release-app/services/insights/GenAI-With-response-Tool/frontend
npm install
```

**Expected output**: Dependencies installed successfully

### 3.2 Configure Frontend Environment (Optional)

Create `.env` file in the `frontend/` directory:

```bash
cp .env.example .env
```

Edit if needed (defaults work for local development):

```bash
# Backend API URL (default: http://localhost:3000)
VITE_API_URL=http://localhost:3000
```

## Step 4: Start the Backend Server

In the **backend terminal**:

```bash
cd backend

# Development mode (with auto-reload)
npm run dev

# OR production mode
npm run build
npm start
```

**Expected output**:

```
🚀 GenAI POC Backend Server running on port 3000
📡 Health check: http://localhost:3000/health
🔌 API endpoint: http://localhost:3000/api/generate
```

**✅ Backend is running!** Keep this terminal open.

## Step 5: Start the Frontend

In the **frontend terminal** (new terminal):

```bash
cd frontend
npm run dev
```

**Expected output**:

```
  VITE v6.0.3  ready in XXX ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

**✅ Frontend is running!**

## Step 6: Open the Application

Open your browser and navigate to:

```
http://localhost:5173
```

You should see the GenAI POC interface!

## Step 7: Test the Application

### 7.1 Test Backend Health

In a new terminal, test the health endpoint:

```bash
curl http://localhost:3000/health
```

**Expected response**:

```json
{
  "status": "ok",
  "timestamp": "2025-01-15T...",
  "service": "genai-poc-backend"
}
```

### 7.2 Test Generation

1. In the browser UI:
   - Select a template (e.g., "Executive")
   - Set days to 7
   - Click "Generate Insights"

2. Watch the backend terminal for logs:

   ```
   📥 Fetching data from generic data source...
   ✅ Fetched X items
   🤖 Generating insights with Gemini...
   ✅ Found 1 function call(s)
   ✅ Final analysis saved to: output/final-analysis-executive-XXX.json
   ```

3. The UI should display the generated insights!

## Troubleshooting

### Backend won't start

**Problem**: Port 3000 already in use

**Solution**:

```bash
# Find what's using port 3000
lsof -i :3000

# Kill the process or change PORT in .env
```

**Problem**: `GEMINI_API_KEY not configured`

**Solution**: Make sure `.env` file exists and has `GEMINI_API_KEY` set

### Frontend can't connect to backend

**Problem**: CORS errors or connection refused

**Solution**:

1. Verify backend is running on port 3000
2. Check `VITE_API_URL` in frontend `.env`
3. Check browser console for specific errors

### API Key Issues

**Problem**: Gemini API errors

**Solution**:

1. Verify API key is correct
2. Check API key has proper permissions
3. Verify you're using the correct model name

### Data Source Issues

**Problem**: Failed to fetch data from generic data source

**Solution**:

1. Verify `DATA_SOURCE_URL` is correct
2. Verify `DATA_SOURCE_PARAMS` format is correct (e.g., "days=7")
3. Check network connectivity
4. Verify the service is accessible
5. Check backend logs for specific error messages
5. Verify `DATA_SOURCE_PARAMS` format is correct (e.g., "days=7")

## Alternative: Container Deployment

You can also run the application using containers:

### Build Containers

```bash
# Build both backend and frontend containers
./scripts/build-containers.sh
```

### Run with Docker/Podman

```bash
# Backend
cd backend
podman run -d \
  -p 3000:3000 \
  -e GEMINI_API_KEY=your-key \
  -e DATA_SOURCE_URL=https://your-data-source.com/api/endpoint \
  -e DATA_SOURCE_PARAMS=days=7 \
  --name genai-backend \
  genai-poc-backend:latest

# Frontend
cd frontend
podman run -d \
  -p 8080:80 \
  -e VITE_API_URL=http://localhost:3000 \
  --name genai-frontend \
  genai-poc-frontend:latest
```

### Deploy to Kubernetes/OpenShift

See the [Production Deployment Guide](../docs/DEPLOYMENT.md) for complete instructions.

## Next Steps

Once everything is working:

1. ✅ Try different templates (executive, technical, mixed, bundle-flow)
2. ✅ Experiment with different day ranges
3. ✅ Check the `backend/output/` directory for saved results
4. ✅ Review the generated insights in the UI
5. ✅ Explore the code to understand the implementation
6. ✅ Run tests: `cd backend && npm test`
7. ✅ Check metrics: `curl http://localhost:3000/metrics`
8. ✅ Review deployment options in [docs/DEPLOYMENT.md](../docs/DEPLOYMENT.md)

## Development Tips

### Backend Development

- Use `npm run dev` for auto-reload on file changes
- Check `backend/output/` for generated results
- Monitor backend logs for debugging

### Frontend Development

- Use `npm run dev` for hot module replacement
- Check browser console for errors
- Use React DevTools for component inspection

### Testing API Directly

You can test the API directly with curl:

```bash
# Generic data source mode (uses DATA_SOURCE_URL and DATA_SOURCE_PARAMS from environment)
curl -X POST http://localhost:3000/api/generate \
  -H "Content-Type: application/json" \
  -d '{
    "template": "executive"
  }'
```

## Common Commands Reference

### Backend

```bash
cd backend
npm install          # Install dependencies
npm run build        # Build TypeScript
npm run dev          # Run in dev mode
npm start            # Run production build
```

### Frontend

```bash
cd frontend
npm install          # Install dependencies
npm run dev          # Run dev server
npm run build        # Build for production
npm run preview      # Preview production build
```

## Success Checklist

- [ ] Backend dependencies installed
- [ ] Backend `.env` configured with API key
- [ ] Backend server running on port 3000
- [ ] Frontend dependencies installed
- [ ] Frontend dev server running on port 5173
- [ ] Browser opens UI successfully
- [ ] Health check endpoint works
- [ ] Generation works and displays results

## Need Help?

- Check the main [README.md](README.md) for detailed documentation
- Review [ARCHITECTURE.md](ARCHITECTURE.md) for system design
- Check backend/frontend logs for error messages
- Review the troubleshooting section above

