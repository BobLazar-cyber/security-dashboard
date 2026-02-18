// src/App.jsx
import React, { useState } from 'react';
import './App.css';

function App() {
  const [target, setTarget] = useState('');
  const [sbom, setSbom] = useState(null);
  const [vulns, setVulns] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const analyze = async () => {
    setLoading(true);
    setSbom(null);
    setVulns(null);
    setError('');

    try {
      // Analyze SBOM
      const sbomRes = await fetch('http://localhost:3001/api/sbom', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target })
      });
      if (!sbomRes.ok) throw new Error("SBOM Generation Failed");
      const sbomData = await sbomRes.json();
      setSbom(sbomData);

      // Scan for Vulns
      const vulnRes = await fetch('http://localhost:3001/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target })
      });
      if (!vulnRes.ok) throw new Error("Vulnerability Scan Failed");
      const vulnData = await vulnRes.json();
      setVulns(vulnData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h1>Security Posture Dashboard</h1>
      <div className="input-group">
        <input 
          type="text" 
          value={target} 
          onChange={(e) => setTarget(e.target.value)} 
          placeholder="Path (e.g., dir:. or docker:image:tag)"
        />
        <button onClick={analyze} disabled={loading}>
          {loading ? 'Analyzing...' : 'Analyze'}
        </button>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="results">
        <div className="panel">
          <h2>📦 SBOM Artifacts ({sbom?.artifacts?.length || 0})</h2>
          <div className="list">
            {sbom?.artifacts?.map((art, i) => (
              <div key={i} className="item">
                <strong>{art.name}</strong> 
                <span className="version">{art.version}</span>
                <span className="type">{art.type}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <h2>🛡️ Vulnerabilities ({vulns?.matches?.length || 0})</h2>
          <div className="list">
            {vulns?.matches?.map((match, i) => (
              <div key={i} className={`item severity-${match.vulnerability.severity.toLowerCase()}`}>
                <div className="vuln-header">
                  <strong>{match.vulnerability.id}</strong>
                  <span className="severity">{match.vulnerability.severity}</span>
                </div>
                <div className="vuln-details">
                  Pkg: {match.artifact.name} ({match.artifact.version})
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
