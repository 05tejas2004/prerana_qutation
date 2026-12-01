# Prerana Service Manager / Quotation Application

A React and Vite project using the Base44 integration. The repository contains a frontend under `src/`, a `backend/` directory, a `base44/` directory, and an OpenAPI specification.

## Develop locally

Prerequisites: Node.js and npm.

```bash
npm install
npm run dev
```

Other available scripts:

```bash
npm run build
npm run lint
npm run typecheck
```

## Configuration

Review the application's existing Base44 integration before running it. Configure required settings using a local `.env.local` file, and never commit real tokens, credentials, or account identifiers. Refer to the actual environment variables required by the source; do not use example URLs as production endpoints.

## Project structure

- `src/`: frontend application
- `backend/`: backend-related code
- `base44/`: Base44 integration code
- `Prerana Service Manager-openapi-spec.json`: API specification
- `TODO.md`: tracked development notes

## Status

This README documents the existing project layout and development commands. Production deployment, backend configuration, and security checks require further validation.
