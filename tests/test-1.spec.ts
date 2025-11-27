import { test, expect } from '@playwright/test';

//test('test', async ({ page }) => {
  // Recording...
  await page.locator('#input-907').click();
  await page.getByRole('group', { name: 'Date Received' }).getByLabel('*Date').click();
  await page.getByRole('button', { name: '19' }).click();
  await page.getByRole('group', { name: 'Date Shipped' }).getByLabel('*Date').click();
  await page.getByRole('button', { name: '20' }).click();
  await page.locator('#input-936').click();
  await page.locator('#input-936').click();
  await page.locator('#input-936').fill('stonex robbot');
  await page.locator('#input-941').click();
  await page.locator('#input-941').fill('robbot automation');
  await page.getByRole('button', { name: 'Next' }).first().click();
  await page.getByText('Upload Files').click();
  await page.getByRole('button', { name: 'Upload Files Or drop files' }).setInputFiles([]);
  await page.getByRole('button', { name: 'Upload Files Or drop files' }).setInputFiles('Open_Account_-_SA-6197299.pdf');
  await page.getByRole('button', { name: 'Done' }).click();
  await page.getByRole('button', { name: 'Next' }).first().click();
  const page1Promise = page.waitForEvent('popup');
  await page.getByRole('link', { name: 'Click Here to Upload' }).click();
  const page1 = await page1Promise;
  await page1.getByLabel('Approve Or Reject Picklist').selectOption('ApproveRejectPickListSet.Approve');
  await page1.getByText('Next', { exact: true }).click();
  await page1.getByLabel('*Approve Comment').fill('robot approved the checklog');
  await page1.getByText('Next', { exact: true }).click();
  await page1.getByText('Submit', { exact: true }).click();
});