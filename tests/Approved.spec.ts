// tests/approved.spec.ts

import { Expect, Locator, test, expect, Page } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

test.setTimeout(90000); 

// --- Funciones de utilidad ---

// Function to generate a random string for comments/reasons
function generateRandomString(length: number): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// Function to get absolute file paths from a directory
function getAbsoluteFilePaths(directoryPath: string): string[] {
    try {
        const files = fs.readdirSync(directoryPath);
        const absolutePaths = files
            .filter(file => fs.statSync(path.join(directoryPath, file)).isFile())
            .map(file => path.join(directoryPath, file));

        if (absolutePaths.length === 0) {
            throw new Error(`No files were found in the directory: ${directoryPath}`);
        }
        
        return absolutePaths;

    } catch (error) {
        console.error(`Error reading directory: ${directoryPath}`, error);
        throw error;
    }
}

// --- Escenario de Prueba Principal ---

test('Salesforce Check Logs Flow (Approved >24h)', async ({ page }) => {

  // Await the navigation properly
  await page.goto('https://sastone--partial.sandbox.lightning.force.com');

  // Login
  await page.getByRole('textbox', { name: 'Username' }).fill('miguel.benitez@stonex.com.partial');
  await page.getByRole('textbox', { name: 'Password' }).fill('Mishij0s2#');
  await page.getByRole('button', { name: 'Log In to Sandbox' }).click();

  // Wait for the URL to change to the homepage URL structure after login
  await page.waitForURL('https://sastone--partial.sandbox.lightning.force.com/lightning/page/home');

  // Navigate to Check Logs
  await page.getByRole('button', { name: 'More' }).first().click();
  await page.getByRole('menuitem', { name: 'Check Logs' }).dblclick();
  
  // Fill out the form details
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
  await page.getByRole('button', { name: 'Next' }).first().click();
  
  // ---------------- File Upload Section (Page 1) ----------------
  // This section uses the old directory C:\Users\miguel.benitez\data checklog pdf
  const directoryPath = 'C:\\Users\\miguel.benitez\\data checklog pdf';

  try {
      const files = fs.readdirSync(directoryPath);
      const fileNames = files.filter(file => fs.statSync(path.join(directoryPath, file)).isFile());

      if (fileNames.length === 0) {
          throw new Error(`No files were found in the directory: ${directoryPath}`);
      } 
      // Changed to pass an array of paths as setInputFiles expects an array
      const absoluteFilePaths = fileNames.map(file => path.join(directoryPath, file));
      
      await page.getByText('Upload Files').click();
      // Use the proper locator for the input when using setInputFiles after a click
      await page.locator('input[name="fileUploader"]').setInputFiles(absoluteFilePaths);
     
      console.log("waiting for the load to complete...");
      
      const doneButton = page.getByRole('button', { name: 'Done' });
      await expect(doneButton).toBeEnabled({ timeout: 30000 }); 
      await doneButton.click();

      await expect(page.locator('p.upload-successful')).toHaveText('Attached Documents: Check Logs (1).pdf', { timeout: 10000 });
      console.log("Validation of successful upload complete on main page.");

  } catch (error) {
      console.error(`Error during file upload: ${error instanceof Error ? error.message : String(error)}`);
      throw error; 
  }
  // ---------------- End of File Upload (Page 1) ----------------

  await page.getByRole('button', { name: 'Next' }).first().click();


  // --- Start of the POPUP flow section --- 

  const context = page.context(); 
  const popupPromise = context.waitForEvent('page');

  const linkLocator = page.getByRole('link', { name: 'Click Here to Upload additional documents and/or See additional details' });

  const urlCapturada = await linkLocator.getAttribute('href'); 
  console.log("Upload succesfully checklog.pdf:", urlCapturada); 

  const [page1] = await Promise.all([
      popupPromise, 
      linkLocator.click(), 
  ]);

  await page1.waitForLoadState('domcontentloaded');

  const randomComment = generateRandomString(150);
  await page1.locator('div').filter({ hasText: /^Edit Reason for Duration > 24 Hours$/ }).click();
  await page1.getByRole('button', { name: 'Edit Reason for Duration > 24' }).click();
  
  // complete the reason
  await page1.getByRole('textbox', { name: 'Reason for Duration > 24 Hours' }).fill(randomComment);

  const commentValue = await page1.getByRole('textbox', { name: 'Reason for Duration > 24 Hours' }).inputValue();
  expect(commentValue.length).toBe(150); 
 
  /// --- Attachment document in the POPUP using the new directory path ---
  
  const uploadDirectoryPath = 'C:\\Users\\miguel.benitez\\documentos checklogs';

  // Get the files using the utility function
  const filesToUpload = getAbsoluteFilePaths(uploadDirectoryPath);
  
  console.log(`Files found in the path..  ready: ${filesToUpload.length}`);

  // Use the files in the action of Playwright on page1 (the popup)
  // We need to click the UI button first to reveal the hidden input in some Salesforce UIs
  
 
await page1.getByRole('tab', { name: 'Documents' }).click();
 await expect(page1.getByText('Add File', { exact: true })).toBeVisible();

  await page1.getByText('Add File', { exact: true }).click();
 
  await page1.getByText('Upload Files').click();
  
  // Now target the file input and provide the list of files
  // Note: Depending on the exact UI implementation, you might need a different selector here. 
  // 'Attach file: Upload Files Or' might not be the input itself.
  await page1.getByRole('button', { name: 'Attach file: Upload Files Or' }).setInputFiles(filesToUpload);

  // Click Done, then Save (Syntax error fixed here)
// 1. Handle initial actions/popups
await page1.getByRole('button', { name: 'Done' }).click();
await page1.getByRole('button', { name: 'Cancel and close' }).click();
await page1.getByRole('button', { name: 'Save' }).click();

// 2. Select the approval option
await page1.getByLabel('Approve Or Reject Picklist').selectOption('ApproveRejectPickListSet.Approve');

// 3. Navigate through the form steps
await page1.getByText('Next', { exact: true }).click();

// 4. Fill the comment and proceed
await page1.getByLabel('*Approve Comment').fill('complete approve for the robot');
await page1.getByText('Next', { exact: true }).click();
await page1.getByText('Next', { exact: true }).click(); // Final next step
console.log('The checklog has been sent. Please wait for notification by email.');
});
