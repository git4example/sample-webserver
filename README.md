# Connection Test Server

A simple Node.js server to test connection binding issues with localhost vs 0.0.0.0.

## Quick Start

### Local Testing

```bash
# Install dependencies
npm install

# Test with localhost binding (only accessible locally)
HOST=localhost PORT=3000 npm start

# Test with 0.0.0.0 binding (accessible from anywhere)
HOST=0.0.0.0 PORT=3000 npm start
```

### Docker Testing

```bash
# Build the image
docker build -t connection-test .

# Run with 0.0.0.0 (WORKS - accessible from host)
docker run -p 3000:3000 -e HOST=0.0.0.0 connection-test

# Run with localhost (FAILS - not accessible from host)
docker run -p 3001:3000 -e HOST=localhost connection-test

# Use nsenter to enter container namespace (when curl not available in container)
# Get container PID
docker inspect -f '{{.State.Pid}}' <container_id>
# Enter network namespace and run curl from host
sudo nsenter -t <pid> -n curl http://localhost:3000

OR 
sudo nsenter -t $(docker inspect -f '{{.State.Pid}}' f046b842c97f) -n curl http://localhost:3000

```

### Docker Compose Testing

```bash
# Start both servers
docker-compose up

# Test accessible server (should work)
curl http://localhost:3000

# Test localhost-bound server (should fail/timeout)
curl http://localhost:3001
```

## Testing Connections

```bash
# Test the main endpoint
curl http://localhost:3000

# Test health endpoint
curl http://localhost:3000/health

# Expected 200 OK response:
# {"status":"OK","message":"Connection successful!","server":{"host":"0.0.0.0","port":"3000","timestamp":"..."}}
```

## Understanding the Issue

- **localhost (127.0.0.1)**: Only accepts connections from within the same container/machine
- **0.0.0.0**: Accepts connections from any network interface (required for Docker port mapping)

When running in Docker, binding to localhost means the server only listens inside the container, making it unreachable from the host machine even with port mapping.
