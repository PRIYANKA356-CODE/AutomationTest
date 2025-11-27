import { test,   expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';


test.setTimeout(90000); // Set a generous timeout (e.g., 90 seconds) for the whole test run

//test('Salesforce Check Logs Flow', async ({ page, }) => {

  // Await the navigation properly
  await page.goto('https://sastone--partial.sandbox.lightning.force.com/lightning/page/home');

  // Login
  await page.getByRole('textbox', { name: 'Username' }).fill('miguel.benitez@stonex.com.partial');
  await page.getByRole('textbox', { name: 'Password' }).fill('Mishij0s2#');
  await page.getByRole('button', { name: 'Log In to Sandbox' }).click();

  // Wait for the URL to change to the homepage URL structure after login
  await page.waitForURL('https://sastone--partial.sandbox.lightning.force.com/lightning/page/home*');

  await page.getByRole('button', { name: 'More' }).click();
  await page.getByRole('menuitem', { name: 'Check Logs' }).dblclick();
  
  
  // Add an explicit assertion to wait for the combobox to be enabled and visible
  await expect(page.getByRole('combobox', { name: 'Representative' })).toBeEnabled({ timeout: 15000 }); 
  await page.getByRole('combobox', { name: 'Representative' }).click();
  await page.getByTitle('Miguel Benitez').click();

  await page.locator('input[name="RepCode"]').fill('805');
  await page.getByRole('combobox', { name: 'Client Name' }).click();
  await page.getByText('benitezDemo Team').click();
  await page.getByRole('combobox', { name: 'Financial Account' }).click();
  await page.getByText('Juan Benitez Individual We').click();

  await page.locator('input[name="Check"]').fill('789');
  await page.locator('input[name="CheckAmount"]').fill('10000');
  await page.getByRole('group', { name: 'Date Received' }).getByLabel('*Date').click();
  await page.getByRole('button', { name: '18', exact: true }).click();
  await page.getByRole('group', { name: 'Date Shipped' }).getByLabel('*Date').click();
  await page.getByRole('button', { name: '19' }).click();
  await page.locator('input[name="ForwardedTo"]').fill('Automation Robot check log');
  await page.locator('input[name="MadePayable"]').fill('Automation Robot check log');
  
  // Use a more specific locator if possible, or force action if necessary
  await page.getByRole('button', { name: 'Next' }).first().click();
  
  // 1. locate element
  const validationMessage = page.locator('p.upload-required', { hasText: 'Please Upload the File(s).' });

  // 2.wait and check
  await expect(validationMessage).toBeVisible();
  
  console.log('Test successfully reached upload stage.');
  await page.getByText('Upload Files').click();

  // Define the directory path (ensure this path is correct for the machine running the test)
  const directoryPath = 'C:\\Users\\miguel.benitez\\data checklog pdf';

  try {
      // 1. read the path
      const files = fs.readdirSync(directoryPath);

      // 2.filter for select one file
      const fileNames = files.filter(file => {
          const filePath = path.join(directoryPath, file);
          return fs.statSync(filePath).isFile();
      });

      // 3. check the file count
      if (fileNames.length === 0) {
          throw new Error(`No files were found in the directory: ${directoryPath}`);
      } else if (fileNames.length > 1) {
          console.warn(`Multiple files found, selecting the first one: ${fileNames[0]}`);
      }

      // 4. complete the absolute path using path.join for cross-platform compatibility
      const absoluteFilePath = path.join(directoryPath, fileNames[0]); 

      // Target the input specifically by its 'name' attribute found in the error log
      const fileInput = page.locator('input[name="fileUploader"]');
      // ---------------------
      
      // Upload the file
      await fileInput.setInputFiles(absoluteFilePath);
          
      console.log("waiting for the load to complete...");
      
      const doneButton = page.getByRole('button', { name: 'Done' });
      await expect(doneButton).toBeEnabled({ timeout: 30000 }); // Wait up to 30s for upload
    
      await doneButton.click();

      // check FINAL success message
      const successMessage = page.locator('p.upload-successful');
      await expect(successMessage).toHaveText('Attached Documents: Check Logs (1).pdf', { timeout: 10000 });
      console.log("Validation of successful upload complete.");

  } catch (error) {
      
      console.error(`Error during test execution: ${error instanceof Error ? error.message : String(error)}`);
      throw error;
  }

  await page.getByRole('button', { name: 'Next' }).first().click();


  // --- Start of the DENIED flow section ---

// 1. Prepare Playwright to capture the NEW TAB that will open
const context = page.context(); 
const popupPromise = context.waitForEvent('page');

// 2. Identify the locator for the link that opens the new popup/tab
const linkLocator = page.getByRole('link', { name: 'Click Here to Upload additional documents and/or See additional details' });

// 3.  Capture the HREF URL string
const urlCapturada = await linkLocator.getAttribute('href'); 
console.log("URL capturada:", urlCapturada); 

// 4. Use Promise.all to wait for the click action AND the new page to load simultaneously.

const [page1] = await Promise.all([
    popupPromise,  
    linkLocator.click(),  
]);

// 5. Wait for the new page to load before interacting
await page1.waitForLoadState('domcontentloaded');

// 6. Execute the rejection actions on the new page ('page1')
await page1.getByLabel('Approve Or Reject Picklist').selectOption('ApproveRejectPickListSet.Reject');
await page1.getByText('Next', { exact: true }).click();
await page1.getByLabel('*Reject Comment').fill('rejected by the robot');

// 7. Loop for the repetitive "Next" clicks (4 more times)
for (let i = 0; i < 4; i++) {
    await page1.getByText('Next', { exact: true }).click();
}

// 8. Submit the form on page1
await page1.getByText('Submit', { exact: true }).click();

// 9. Close the popup tab. 
await page1.close();


  }); 
