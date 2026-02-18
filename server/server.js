// server.js
const express = require('express');
const { exec } = require('child_process');
const cors = require('cors');
const path = require('path');
const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());

// Helper to run commands
const runCommand = (cmd, args) => new Promise((resolve, reject) => {
  // Use local binaries if available, otherwise assume global
  const binaryPath = path.resolve(__dirname, '../../bin', cmd);
  const commandToRun = require('fs').existsSync(binaryPath) ? binaryPath : cmd;

  exec(`${commandToRun} ${args}`, { maxBuffer: 1024 * 1024 * 50 }, (error, stdout, stderr) => {
    if (error) {
      console.error(`Error running ${cmd}:`, stderr);
      reject(error);
    } else {
      resolve(stdout);
    }
  });
});

// Endpoint: Generate SBOM
app.post('/api/sbom', async (req, res) => {
  const { target } = req.body;
  if (!target || !/^[a-zA-Z0-9_\-\.\:\/]+$/.test(target)) {
    return res.status(400).json({ error: "Invalid target format. Use only alphanumeric chars, dashes, dots, and colons." });
  }

  try {
    console.log(`Generating SBOM for: ${target}`);
    // Use syft to output JSON
    const output = await runCommand('syft', `"${target}" -o json`);
    res.json(JSON.parse(output));
  } catch (error) {
    res.status(500).json({ error: "Failed to generate SBOM", details: error.message });
  }
});

// Endpoint: Scan Vulnerabilities
app.post('/api/scan', async (req, res) => {
  const { target } = req.body;
  if (!target || !/^[a-zA-Z0-9_\-\.\:\/]+$/.test(target)) {
    return res.status(400).json({ error: "Invalid target format." });
  }

  try {
    console.log(`Scanning vulnerabilities for: ${target}`);
    // Use grype to scan and output JSON
    const output = await runCommand('grype', `"${target}" -o json`);
    res.json(JSON.parse(output));
  } catch (error) {
    res.status(500).json({ error: "Failed to scan vulnerabilities", details: error.message });
  }
});

app.listen(port, () => {
  console.log(`Security Dashboard API running on http://localhost:${port}`);
});
