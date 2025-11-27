const { chromium } = require("@playwright/test");

(async () => {
  const browser = await chromium.launch({ headless: false });
  // Create a new browser context (similar to an incognito window session)
  const context = await browser.newContext();
  const page = await context.newPage();

  // Define credential for the login
  const username = 'Miguel.benitez@stonex.com.partial';
  const password = 'Mishij0s2#'; 

  try {
    // Navigate to the Salesforce URL
    await page.goto('https://sastone--partial.sandbox.my.salesforce.com/');
    console.log("Navigated to web page");

    // --- Login Actions ---

    // 1. Fill the 'username' field using its ID
    await page.locator('#username').fill(username);
    console.log("Entered username");

    // 2. Fill the 'password' field using its ID
    await page.locator('#password').fill(password);
    console.log("Entered password");

    // 3. Click the login button using its ID
    await page.locator('#Login').click();
    console.log("Clicked login button");

    // wait for approval of the sales for authentication app
     await page.waitForTimeout(15000); 

    // wait open the borwser 
    await page.waitForURL('https://sastone--partial.sandbox.lightning.force.com/lightning/page/home'); 
    console.log("Successfully navigated to homepage.");


  } catch (error) {
    console.error("An error occurred:", error);
  
} finally { 
       // close the browser
       if (browser) {
        await browser.close();
         console.log("Browser closed.");
       }
  }
})();