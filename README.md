# Security Dashboard

A full-stack monitoring tool for local security scans. This dashboard aggregates results from vulnerability scanners and provides a real-time view of your system's security posture.

## Features
- **Scan Aggregation**: Integrates with local tools like `grype` and `syft`.
- **Live Updates**: Real-time dashboard built with React and Vite.
- **Node.js Backend**: Lightweight Express server to manage scan data.

## Getting Started

### Prerequisites
- Node.js & npm
- [Grype](https://github.com/anchore/grype) installed locally

### Installation
1. Install dependencies for both client and server:
   ```bash
   npm install
   cd client && npm install
   cd ../server && npm install
   ```

2. Start the server:
   ```bash
   cd server && node server.js
   ```

3. Start the client:
   ```bash
   cd client && npm run dev
   ```

## Development
This project uses Playwright for end-to-end testing. Run tests with:
```bash
npx playwright test
```
