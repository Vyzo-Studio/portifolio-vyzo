const {defineConfig,devices} = require('@playwright/test');
module.exports=defineConfig({
  testDir:'./qa',
  webServer:{command:'python3 -m http.server 4173 --bind 127.0.0.1',url:'http://127.0.0.1:4173',reuseExistingServer:true},
  timeout:25000,
  expect:{timeout:7000},
  retries:0,
  use:{...devices['Desktop Chrome'],browserName:'chromium',headless:true,viewport:{width:1366,height:820},reducedMotion:'no-preference'},
  projects:[{name:'chromium',use:{browserName:'chromium'}}]
});