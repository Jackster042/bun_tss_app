# Plan B: Streamlined CI/CD Setup

## Overview

A lightweight, fast CI/CD pipeline focused on simplicity and developer productivity. This plan prioritizes speed and ease of use while maintaining essential quality checks and Docker deployment.

## Architecture

```mermaid
graph TD
    A[Developer Push] --> B[GitHub Actions Trigger]
    B --> C[Parallel Jobs]
    C --> D[Lint & Format]
    C --> E[Type Check]
    C --> F[Unit Tests]
    D --> G{All Pass?}
    E --> G
    F --> G
    G -->|Fail| Z[Report Error]
    G -->|Pass| H[Build Docker Image]
    H --> I{Branch?}
    I -->|main| J[Push & Deploy]
    I -->|PR| K[Build Only]
    J --> L[Production Ready]
```

## Implementation Details

### 1. Development Environment Setup

**Files to create:**

- `Dockerfile` - Single-stage production Docker image
- `.dockerignore` - Docker ignore patterns
- `docker-compose.yml` - Simple local development setup

**Key features:**

- Simple Docker setup for local development
- Fast build times
- Easy to understand and modify

### 2. Code Quality Tools

**Files to create:**

- `.eslintrc.json` - Minimal ESLint configuration
- `.prettierrc` - Prettier formatting rules
- `.prettierignore` - Files to exclude

**Scripts to add to `package.json`:**

- `lint`: Run ESLint checks
- `format`: Format code with Prettier
- `check`: Run lint + type-check + test in sequence

### 3. GitHub Actions Workflows

**Files to create:**

- `.github/workflows/ci-cd.yml` - Combined CI/CD pipeline

**Single Pipeline (`ci-cd.yml`) stages:**

1. **Setup**

   - Checkout code
   - Setup Bun runtime
   - Cache dependencies

2. **Quality Checks (Parallel)**

   - ESLint check
   - Prettier check
   - TypeScript type check
   - Unit tests with Vitest

3. **Build & Deploy**
   - Build Docker image (only on main branch)
   - Push to registry (only on main branch)
   - Deploy (only on main branch)

### 4. Docker Configuration

**Single Dockerfile:**

- Optimized Bun runtime image
- Production-ready but simple
- Health check included
- Minimal layers for faster builds

**docker-compose.yml:**

- Simple development service
- Volume mounts for hot reload
- Environment variable support

### 5. Testing Infrastructure

**Files to create:**

- `vitest.config.ts` - Simple Vitest configuration

**Features:**

- Basic test configuration
- Coverage reporting (optional)
- Fast test execution

### 6. Environment Management

**Files to create:**

- `.env.example` - Template for environment variables

### 7. Documentation

**Files to create:**

- `docs/SETUP.md` - Quick setup guide
- Update `README.md` with CI/CD info

## File Structure

```
.
├── .github/
│   └── workflows/
│       └── ci-cd.yml
├── bun_tss_app/
│   ├── Dockerfile
│   ├── docker-compose.yml
│   ├── .dockerignore
│   ├── .eslintrc.json
│   ├── .prettierrc
│   ├── .prettierignore
│   ├── vitest.config.ts
│   └── .env.example
├── docs/
│   └── SETUP.md
└── PLAN_B_STREAMLINED_CI_CD.md
```

## Key Features

### Advantages

- **Fast**: Parallel job execution, minimal overhead
- **Simple**: Single workflow file, easy to understand
- **Quick setup**: Minimal configuration, faster to implement
- **Cost-effective**: Lower GitHub Actions minutes usage
- **Developer-friendly**: Straightforward workflow, easy debugging

### Considerations

- Less comprehensive security scanning
- Single-stage Docker build (larger image size)
- No separate staging environment
- Less detailed documentation

## Implementation Steps

1. **Setup Code Quality Tools** (20 min)

   - Configure ESLint and Prettier
   - Add npm scripts
   - Test locally

2. **Create Docker Configuration** (30 min)

   - Write Dockerfile
   - Setup docker-compose.yml
   - Test builds locally

3. **Setup GitHub Actions** (30 min)

   - Create combined CI/CD workflow
   - Configure caching
   - Test on PR and main branch

4. **Create Documentation** (15 min)
   - Write quick setup guide
   - Update README

**Total estimated time: ~2 hours**

## Dependencies to Add

```json
{
  "devDependencies": {
    "@typescript-eslint/eslint-plugin": "^7.0.0",
    "@typescript-eslint/parser": "^7.0.0",
    "eslint": "^8.57.0",
    "eslint-plugin-react": "^7.34.0",
    "eslint-plugin-react-hooks": "^4.6.0",
    "prettier": "^3.2.0"
  }
}
```

## Environment Variables Needed

- `DOCKER_REGISTRY` - Docker registry URL (GitHub Actions secret)
- `DOCKER_USERNAME` - Registry username (GitHub Actions secret)
- `DOCKER_PASSWORD` - Registry password/token (GitHub Actions secret)

## Workflow Example

```yaml
name: CI/CD

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  quality:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: oven-sh/setup-bun@v1
      - run: bun install
      - run: bun run lint
      - run: bun run format:check
      - run: bun run type-check
      - run: bun run test

  build-and-deploy:
    needs: quality
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Build and push Docker image
        # Docker build steps
      - name: Deploy
        # Deployment steps
```

## Comparison with Plan A

| Feature           | Plan A                | Plan B            |
| ----------------- | --------------------- | ----------------- |
| Setup Time        | ~4 hours              | ~2 hours          |
| Workflow Files    | 4 separate            | 1 combined        |
| Docker Stages     | Multi-stage           | Single-stage      |
| Security Scanning | Yes (Trivy)           | No                |
| Dev Containers    | Yes                   | No                |
| Documentation     | Comprehensive         | Minimal           |
| Pipeline Speed    | Slower (more checks)  | Faster (parallel) |
| Complexity        | High                  | Low               |
| Best For          | Enterprise/Production | Startups/MVPs     |

## When to Choose Plan B

- Rapid prototyping and MVP development
- Small team (< 5 developers)
- Limited CI/CD budget
- Need quick setup and deployment
- Simple deployment requirements
- Can add features incrementally later

## Migration Path

Plan B can be upgraded to Plan A by:

1. Splitting workflow into separate files
2. Adding multi-stage Dockerfile
3. Integrating security scanning
4. Adding dev containers
5. Expanding documentation
