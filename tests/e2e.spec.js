import { test, expect } from '@playwright/test';

test('security dashboard analyzes local directory', async ({ page }) => {
  console.log('Navigating to dashboard...');
  await page.goto('http://localhost:3000');
  
  console.log('Checking title...');
  await expect(page).toHaveTitle(/Security Dashboard/);
  
  // Scan the server directory (smaller than root)
  const target = 'dir:./security-dashboard/server';
  console.log(`Analyzing target: ${target}`);
  
  await page.fill('input', target);
  await page.click('button');
  
  console.log('Waiting for analysis...');
  // Button should say "Analyzing..."
  await expect(page.locator('button')).toHaveText('Analyzing...');
  
  // Wait for results
  // The header updates to "SBOM Artifacts (N)"
  await expect(page.locator('.panel h2').first()).toContainText('SBOM Artifacts (');
  
  console.log('Verifying SBOM content...');
  // Should find "express" in the list since we scanned the server dir
  await expect(page.locator('.list').first()).toContainText('express');
  
  console.log('Test Complete!');
});
