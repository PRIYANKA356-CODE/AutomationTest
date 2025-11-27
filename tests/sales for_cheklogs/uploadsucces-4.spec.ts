import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

// Increase the timeout for potentially slow Salesforce operations (optional but helpful)
//test.setTimeout(60000); // 60 seconds total timeout for this specific test

test('Salesforce Check Logs Flow', async ({ page }) => {
  await page.goto('https://sastone--partial.sandbox.lightning.force.com/lightning/page/home');

  // Login
  await page.getByRole('textbox', { name: 'Username' }).fill('miguel.benitez@stonex.com.partial');
  await page.getByRole('textbox', { name: 'Password' }).fill('Mishij0s2#');
   await page.screenshot({ path: 'screenshots/homepage-login.png' });
  await page.getByRole('button', { name: 'Log In to Sandbox' }).click();

   
  // Navigate to Check Logs
  test.setTimeout(60000); 
  
  await page.waitForURL('https://sastone--partial.sandbox.lightning.force.com/lightning/page/home*');
  await page.getByRole('button', { name: 'More' }).click();
  await page.getByRole('menuitem', { name: 'Check Logs' }).click();
  await expect(page.getByRole('combobox', { name: 'Representative' })).toBeEnabled({ timeout: 15000 }); // Wait up to 15 seconds for this specific element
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
  await page.getByRole('button', { name: '23' }).click();
  await page.getByRole('group', { name: 'Date Shipped' }).getByLabel('*Date').click();
  await page.getByRole('button', { name: '24' }).click();
  await page.locator('input[name="ForwardedTo"]').fill('Automation Robot check log');
  await page.locator('input[name="MadePayable"]').fill('Automation Robot check log');
  await page.screenshot({ path: 'screenshots/homepage-capture-data.png' });
  await page.getByRole('button', { name: 'Next' }).first().click();
      
   // 1. locate element
  const validationMessage = page.locator('p.upload-required', { hasText: 'Please Upload the File(s).' });

  // 2.wait and check
  await expect(validationMessage).toBeVisible();
  
    console.log('Test successfully');
await page.getByText('Upload Files').click();
 
// ... upload the the file

const directoryPath = 'C:\\Users\\miguel.benitez\\data checklog pdf';

try {
      // 1. read the path  
      const files = fs.readdirSync(directoryPath);

      // 2.filter for select one file
      const fileNames = files.filter(file => {
          const filePath = path.join(directoryPath, file);
          return fs.statSync(filePath).isFile();
      });

      // 3. checck the file
      if (fileNames.length === 0) {
          throw new Error(`No files were found in the directory: ${directoryPath}`);
      } else if (fileNames.length > 1) {
          console.warn(`select multiples files, select: ${fileNames[0]}`);
      }

      // 4. complete the path  
            const absoluteFilePath = path.join(directoryPath, fileNames[0]); 

      // upload the file
      await page.getByRole('button', { name: 'Upload Files Or drop files' }).setInputFiles(absoluteFilePath);
          
     await page.screenshot({ path: 'Upload-successfully.png' });
     console.log("waiting for the load...");
    
      await page.getByRole('button', { name: 'Done' }).click();

      // check  end
      const textoEsperado = "Attached Documents: Check Logs (1).pdf";
      const elementoP = page.locator('p.upload-successful');

      await expect(elementoP).toHaveText('Attached Documents: Check Logs (1).pdf');
          
      console.log("¡validate the successfull upload , .");

  } catch (error) {
      
      if (error instanceof Error) {
          console.error(`Error durante la ejecución del test: ${error.message}`);
      } else {
          console.error(`Ocurrió un error desconocido: ${error}`);
      }
        throw error;
  }

  await page.getByRole('button', { name: 'Next' }).first().click();

/// validate the upload and  approved

await page.getByRole('button', { name: 'Finalize and Submit' }).click();
await page.screenshot({ path: 'checklog-approved.png' });
await page.screenshot({ path: 'approved-successfully.png' });
await page.getByRole('button', { name: 'Submit' }).click();

});