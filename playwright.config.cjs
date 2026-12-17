const {defineConfig,devices} = require('@playwright/test');
module.exports=defineConfig({
 testDir:'./qa',timeout:45000,expect:{timeout:9000},retries:0,
 use:{headless:true,viewport:{width:1366,height:820},reducedMotion:'no-preference',screenshot:'only-on-failure',trace:'retain-on-failure'},
 projects:[
 {name:'chromium',use:{...devices['Desktop Chrome'],viewport:{width:1366,height:820}}},
 {name:'firefox',use:{...devices['Desktop Firefox'],viewport:{width:1366,height:820}}},
 {name:'webkit',use:{...devices['Desktop Safari'],viewport:{width:1366,height:820}}}
 ]
});
