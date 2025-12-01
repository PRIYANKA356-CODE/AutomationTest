// tests/approved+24h.spec.ts


import { Expect, Locator, test, expect,  defineConfig   } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

 
// --------------------------------------------------------

test.setTimeout(90000); 
//for complte the reasson fro approved 24hours
function generateRandomString(length: number): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

test('Salesforce Check Logs Flow', async ({ page }) => {

//use: {
//  trace: 'on-first-retry', // Recoge trazas si la prueba falla
//  }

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
  // Ejemplo: search the button   "Next"inside the form  "myForm"
// Esta línea es suficiente para hacer clic en el botón 'Next'
// Usa el contenedor principal, la clase única del componente LWC, y luego el botón anidado
await page.getByRole('button', { name: 'Next' }).nth(1).click();

  
  // ---------------- File Upload Section ----------------
 // const directoryPath = 'C:\\Users\\miguel.benitez\\data checklog pdf';
//await page.getByRole('button', { name: 'Next' }).nth(1).click();realtive path  for run the tesi from the pipeline
    const relativePathToFolder = 'TestData/data checklog pdf';
    const uploadDir = path.join(process.cwd(), relativePathToFolder);
    

  try {
      const files = fs.readdirSync(uploadDir);
      const fileNames = files.filter(file => fs.statSync(path.join(uploadDir, file)).isFile());


      if (fileNames.length === 0) {
          throw new Error(`No files were found in the directory: ${uploadDir}`);
      } 
      const absoluteFilePath = path.join(uploadDir, fileNames[0]); // Select only the first file
      
      await page.getByText('Upload Files').click();
      const fileInput = page.locator('input[name="fileUploader"]');
      
      await fileInput.setInputFiles(absoluteFilePath);
          
      console.log("waiting for the load to complete...");
      
      const doneButton = page.getByRole('button', { name: 'Done' });
      await expect(doneButton).toBeEnabled({ timeout: 30000 }); 
    
      await doneButton.click();

      await expect(page.locator('p.upload-successful')).toHaveText('Attached Documents: Check Logs (1).pdf', { timeout: 10000 });
      console.log("Validation of successful upload complete.");

  } catch (error) {
      console.error(`Error during file upload: ${error instanceof Error ? error.message : String(error)}`);
      throw error; 
  }
  // ---------------- End of File Upload ----------------

await page.getByRole('button', { name: 'Next' }).nth(1).click();

  // --- Start of the DENIED flow section 

  const context = page.context(); 
  const popupPromise = context.waitForEvent('page');

  const linkLocator = page.getByRole('link', { name: 'Click Here to Upload additional documents and/or See additional details' });

  const urlCapturada = await linkLocator.getAttribute('href'); 
  console.log("URL capturada:", urlCapturada); 

  const [page1] = await Promise.all([
      popupPromise, 
      linkLocator.click(), 
  ]);

  await page1.waitForLoadState('domcontentloaded');

  const randomComment = generateRandomString(150);

  // Click the Edit button first
  await page1.locator('div').filter({ hasText: /^Edit Reason for Duration > 24 Hours$/ }).click();

  await page1.locator('div').filter({ hasText: /^Edit Reason for Duration > 24 Hours$/ }).click();

  await page1.getByRole('button', { name: 'Edit Reason for Duration > 24' }).click();
  
  // complete the reasson
  await page1.getByRole('textbox', { name: 'Reason for Duration > 24 Hours' }).fill(randomComment);

  const commentValue = await page1.getByRole('textbox', { name: 'Reason for Duration > 24 Hours' }).inputValue();
  expect(commentValue.length).toBe(150); 
  await page1.getByRole('button', { name: 'Save' }).click();
  await page1.getByLabel('Approve Or Reject Picklist').selectOption('ApproveRejectPickListSet.Approve');
  await page1.getByText('Next', { exact: true }).click();
 await page1.getByLabel('*Approve Comment').fill('complete approve for the robot');
 await page1.getByText('Next', { exact: true }).click();
 await page1.getByText('Next', { exact: true }).click();
});
