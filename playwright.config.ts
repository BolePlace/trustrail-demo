import {defineConfig,devices} from '@playwright/test';

export default defineConfig({
  testDir:'./e2e',
  timeout:30_000,
  expect:{timeout:5_000},
  fullyParallel:true,
  reporter:'list',
  use:{
    baseURL:'http://127.0.0.1:3100',
    trace:'retain-on-failure',
    ...devices['Desktop Chrome'],
    launchOptions:process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}:{args:['--no-sandbox']},
  },
  webServer:{
    command:'npm run dev -- --hostname 127.0.0.1 --port 3100',
    url:'http://127.0.0.1:3100/landing/',
    reuseExistingServer:!process.env.CI,
    timeout:120_000,
  },
});
