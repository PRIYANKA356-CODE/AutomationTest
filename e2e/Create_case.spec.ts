import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

// --------------------------------------------------------
// Configuración general
test.setTimeout(90_000);
const targetEmail = 'miguel.benitez@stonex.com';

//random reason
function generateRandomString(length: number): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}
//random id
function generateRandom9DigitNumber() {
  const randomNumber = Math.floor(Math.random() * 900000000) + 100000000;
  return String(randomNumber);
}
//random phone
function generateRandomPhoneNumber(length = 10) {
if (length < 10) {
    length = 10;
  }
const primerDigito = '1';

  const min = Math.pow(10, length - 1);
  const max = Math.pow(10, length) - 1;
  const randomNumber = Math.floor(Math.random() * (max - min + 1)) + min;
  const remainingDigits = String(randomNumber);
  return primerDigito + remainingDigits;
}

//random rep code
function generarNumeroAleatorioDeCincoDigitos(p0?: number) {
    return Math.floor(10000 + Math.random() * 90000).toString();
}



function generateRandomNumber(digitos: number = 9): string {
  if (!Number.isInteger(digitos) || digitos < 2 || digitos > 9) {
    throw new Error("La cantidad de dígitos debe ser un entero entre 2 y 9.");
  }

  const base = 10 ** (digitos - 1);   // Ej: 2 → 10, 9 → 100000000
  const rango = 9 * base;             // Ej: 2 → 90, 9 → 900000000
  const valor = Math.floor(base + Math.random() * rango); // [base, base+rango-1]
  return String(valor);
}






 



test.describe('Salesforce Case Creation Case', () => {

  test.beforeEach(async ({ page }) => {
    const shotsDir = path.join(process.cwd(), 'screenshots');
    if (!fs.existsSync(shotsDir)) {
      fs.mkdirSync(shotsDir);
    }

    page.on('console', (msg) => {
      console.log(`[Browser console] ${msg.type()}: ${msg.text()}`);
    });

    // --- Login ---
    
const context = page.context(); 

// --- Use the context and page objects to clear state ---
// ckear cache
 await page.goto('https://sastone--partial.sandbox.lightning.force.com', { waitUntil: 'load' });

await context.clearCookies();

await page.evaluate(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
});

//Login    
    await page.goto('https://sastone--partial.sandbox.lightning.force.com', { waitUntil: 'domcontentloaded' });
    await page.getByRole('textbox', { name: 'Username' }).fill('miguel.benitez@stonex.com.partial');
    await page.getByRole('textbox', { name: 'Password' }).fill('Mishij0s2#');
    await page.getByRole('button', { name: 'Log In to Sandbox' }).click();
    await page.waitForURL('https://sastone--partial.sandbox.lightning.force.com/lightning/page/home');
    


    // Log del navegador
    await page.evaluate(() => {
        console.log('Log desde el navegador: Login completado.');
    });
  });


  // --- Test  1: create a new case
  
  test('Create a new Individual Case with Details', async ({ page }) => {
    console.log('start create a case');

    
    await page.goto('https://sastone--partial.sandbox.lightning.force.com/lightning/page/home');


    // capture Rep Code
    const expectedRandomValue = generateRandomNumber(5);
    const repCodeInput = page.locator('input[name="Rep_Code"]');
    await repCodeInput.fill(expectedRandomValue);
    await expect(repCodeInput).toHaveValue(expectedRandomValue);
    const calculatedValue = await repCodeInput.inputValue();
    console.log(`the Rep code use is: ${calculatedValue}`);

    // capture the Account NickName
    const accountNicknameValue = "robotAutomationCreateCase";
    const accountNicknameInput = page.locator('input[name="Account_Nickname"]');
    await accountNicknameInput.fill(accountNicknameValue);
    await expect(accountNicknameInput).toHaveValue(accountNicknameValue);
    console.log(`nickname Robot Automationnew case: ${accountNicknameValue}`);


    // capture the Financial Advidor
    const targetTeamName = "TestQAmab";
    const specificPlaceholder = "Search Financial Advisor Teams...";
    const faInputLocator = page.getByPlaceholder(specificPlaceholder).first();

    await expect(faInputLocator).toBeEnabled({ timeout: 20000 }); 
    await faInputLocator.fill(targetTeamName);
    await page.waitForTimeout(1500); 
    await faInputLocator.press('Enter');
    await page.getByPlaceholder('Search Financial Advisor').click();
   //await locator.getByRole('link', { name: 'TestQAmab' }).click();
    await page.getByText('TestQAmab', { exact: true }).click();
    await page.getByRole('button', { name: 'Next' }).nth(3).click();
    const page1Promise = page.waitForEvent('popup');
    await page.getByRole('link', { name: '> Go To Case to Continue' }).click();
    const page1 = await page1Promise;
    console.log("capture financial advisor check."); 

    // Capture the Create a new case
    const currentURL = page1.url();
    console.log('New case are created:', currentURL);
    await page1.getByText('Add Authorized Party', { exact: true }).click();

    ///select individual
    await page1.locator('.slds-radio_faux').first().click();

    await page1.getByText('Individual', { exact: true }).click();
    await page1.waitForSelector('flowruntime-lwc-body', { state: 'visible', timeout: 40000 });
    await expect.soft(page1.getByText(/Choose the record where Form CRS delivery has been documented\./)).toBeVisible({ timeout: 15000 });

    console.log("advance test.");
    //await page.getByRole('button', { name: 'Next' }).click();

    // select the Relationship to populate Authorized PArty
    const searchInput = page1.getByPlaceholder('Search Relationships...');
    await searchInput.click();
    await expect(page1.locator('div[role="listbox"]')).toBeVisible();
    const firstActualOption = page1.getByRole('option').nth(1); 
    await expect(firstActualOption).toBeVisible();
    await firstActualOption.click();
    await page1.locator('.flow-button__NEXT button').click();
    
    console.log("Relationship to populate are selected.");

    // capture data
    const randomSSN = generateRandomNumber(9);
    const ssnInput = page1.locator('input[name="Social_Security_Number"]');
    await ssnInput.fill(randomSSN);
    await expect(ssnInput).toHaveValue(randomSSN);
    console.log("captured Social Security Number.");

    // Validate the sufix


    // Capture Contact Information Mobile
    const phoneTypeGroup = page1.locator('fieldset:has-text("Phone Type")');
    await phoneTypeGroup.getByText('Mobile', { exact: true }).click();
    const randomPhone = generateRandomPhoneNumber(10);  
    const phoneNumberInput = page1.locator('input[name="Phone_Number_Text_1"]');
    await phoneNumberInput.fill(randomPhone);
    await expect(phoneNumberInput).toHaveValue(randomPhone);
    console.log("capture a random  mobile  phone US number .");
    
    //capture Employment Information
//open the accordion
  await page1.waitForSelector('flowruntime-lwc-body', { state: 'visible', timeout: 30000 }); 
const accordionButton = page1.getByRole('button', { name: 'Employment Information' });
if (await accordionButton.getAttribute('aria-expanded') === 'false') {
    console.log("open divs.");
    await accordionButton.click();
} else {
    console.log("the divs are open(aria-expanded es true).");
}await expect(accordionButton).toHaveAttribute('aria-expanded', 'true', { timeout: 10000 });
await expect(page1.getByLabel('Employment Status')).toBeVisible({ timeout: 10000 });
await page1.locator('select[name="Employment_Status"]').selectOption('Employment_Status_picklist.Employed');
await page1.locator('select[name="Occupation"]').selectOption('Occupation_picklist.Education/Training Employment');
await page1.getByLabel('Industry Category').selectOption({ value: 'Manufacturing' }) ;
await page1.getByLabel('Industry Subcategories').selectOption({ value: 'Apparel Manufacturing' });
  const jobTitleInput = page1.locator('input[name="Job_Position_Title"]');
  await jobTitleInput.fill('Senior Engineer');
  console.log ('employment captured');
//capture EMployer Information
  const businessNameInput = page1.locator('input[name="Employer_Business_Name"]');
  await businessNameInput.fill('STONEX');
  await page1.getByRole('button', { name: 'Next' }).click();
  console.log ('Capture Employer Information');
 //Capture Employer Address
   const addressInputLocator = page1.locator('input.slds-input[type="text"]');
  const addressValue = await addressInputLocator.inputValue();
  const cityInput = page1.locator('input.slds-input[type="text"]').last();  
  await cityInput.fill('');
  await cityInput.fill('Birmingham');
  const birminghamOption = page1.getByRole('option', { name: 'Birmingham' });
  const stateComboboxButton = page1.locator('button[name="state"]');
  await stateComboboxButton.click();
  const alabamaOption = page1.getByRole('option', { name: 'Alabama' });
  const firstOption = page1.getByRole('option').first();
    await firstOption.click();
  
  const zipCodeInput = page1.locator('input.slds-input[type="text"]').last(); 
  await zipCodeInput.fill('35243');

  const nextButton = page1.getByTitle('Next');
  await nextButton.click();
    const overrideButton = page1.getByRole('button', { name: 'Override Address Validation' });
  await overrideButton.click();
  const nextAfterOverrideButton = page1.getByRole('button', { name: 'Next' });
  await nextAfterOverrideButton.click();
  const secondNextButton = page1.getByRole('button', { name: 'Next' }); 
  await secondNextButton.click();

console.log ('Employer Addres with override');

//Management//
//Demographics//
  const singleTextElement = page1.getByText('Single', { exact: true });
  await singleTextElement.click();

  //financial Profile
    const annualIncomeSelect = page1.locator('select[name="Annual_Income"]');
  await annualIncomeSelect.selectOption({ index: 3 });
  await expect(annualIncomeSelect).toHaveValue('Annual_Income_picklist.$100%2C000-$199%2C999');
  await expect(page1.locator('select[name="Annual_Income"] option:checked')).toContainText('$100,000-$199,999');
  const netWorthSelect = page1.locator('select[name="Net_Worth"]');
  await netWorthSelect.selectOption({ value: 'Net_Worth_picklist.$2%2C500%2C000-Or More' });
  await expect(page1.locator('select[name="Net_Worth"] option:checked')).toContainText('$2,500,000-Or More');
  await expect(netWorthSelect).toHaveValue('Net_Worth_picklist.$2%2C500%2C000-Or More');
  const liquidNetWorthSelect = page1.locator('select[name="Liquid_Net_Worth"]');
  const lastOptionValue = await liquidNetWorthSelect.locator('option').last().getAttribute('value');
  const taxBracketSelect = page1.locator('select[name="Tax_Bracket"]');
  await taxBracketSelect.selectOption({ label: '--None--' });
  await expect(taxBracketSelect).toHaveValue('FlowImplicit__DefaultTextChoiceName');
  await taxBracketSelect.selectOption({ label: '21-25%' });
  const liquiditySelect = page1.locator('select[name="Liquidity_Need"]');
  await liquiditySelect.selectOption({ label: 'Medium' });
  const timeHorizonSelect = page1.locator('select[name="Time_Horizon"]');
  await timeHorizonSelect.selectOption({ label: '7-9 years' });
  const investmentProfileSelect = page1.locator('select[name="Investment_Profile"]');
  await investmentProfileSelect.selectOption({ label: 'Moderately Conservative' });
console.log("Financial Profile completed");


    const stocksBondsSelect = page1.locator('select[name="Investiment_Stocks_Bonds"]');
  await stocksBondsSelect.selectOption({ label: 'Average' });
  const optionsSelect = page1.locator('select[name="Investiment_Options"]');
  await optionsSelect.selectOption({ label: 'Limited' });
  const mutualFundsSelect = page1.locator('select[name="Investiment_Mutual_Funds"]');
  await mutualFundsSelect.selectOption({ label: 'Limited' });
  const insuranceSelect = page1.locator('select[name="Investment_Variable_Annuities_and_Life_Insurance"]');
  await insuranceSelect.selectOption({ label: 'Average' });
  const alternativeInvSelect = page1.locator('select[name="Investment_Alternative_Investments"]');
  await alternativeInvSelect.selectOption({ label: 'Average' });
console.log("investment experience complete");

//Customer information
  const incomeTextElement = page1.getByText('Income', { exact: true });
  await incomeTextElement.click();
  const existingClientTextElement = page1.getByText('Existing Client', { exact: true });
  await existingClientTextElement.click();
console.log("Customer information complete");

//GOvernment Identification
  const govIdSelect = page1.locator('select[name="Government_Identification_Type"]');
  await govIdSelect.selectOption({ label: 'Drivers License' });
  const documentNumber = generarNumeroAleatorioDeCincoDigitos();
  const documentNumberInput = page1.locator('input[name="Document_Number"]'); 
  await documentNumberInput.fill(documentNumber);
  const stateOfIssuanceSelect = page1.locator('select[name="State_of_Issuance"]');
  await stateOfIssuanceSelect.selectOption({ label: 'California' });
  const issuanceDateInput = page1.locator('input[name="Issuance_Date"]'); 
    await page1.locator('input[name="Issuance_Date"]').click(); 
    await page1.getByRole('combobox', { name: 'Pick a Year' }).selectOption('2021');
    await page1.getByText('Today', { exact: true }).click();
    await page1.locator('input[name="Expiration_Date"]').click(); 
    await page1.getByText('Today', { exact: true }).click();

console.log("government Identification completed")

//trading Authorization information
const tradingAccordionBtn = page1.getByRole('button', {
    name: 'Trading Authorization Information',
    exact: true,
  });
  // ... (accordion open logic) ...
  await expect(tradingAccordionBtn).toBeVisible({ timeout: 10_000 });
  if ((await tradingAccordionBtn.getAttribute('aria-expanded')) !== 'true') {
    await tradingAccordionBtn.click();
    await expect(tradingAccordionBtn).toHaveAttribute('aria-expanded', 'true');
  }

  const sectionId = await tradingAccordionBtn.getAttribute('aria-controls');
  const withinTrading = sectionId ? page1.locator(`#${sectionId}`) : page1;

  const yesOption = withinTrading.getByRole('radio', { name: 'Yes', exact: true });
   await yesOption.click({ force: true });
   const authorizedAuthorityLabel = withinTrading.getByText('Does this person have authority to trade in the account?');
   await authorizedAuthorityLabel.waitFor({ state: 'visible' });
   await expect(withinTrading.getByRole('radio', { name: 'Yes', exact: true })).toHaveCount(1);
   await page1.waitForLoadState('domcontentloaded');
   const yesLabelText = page1.getByText('Yes', { exact: true }).first();
   await yesLabelText.click(); 
   const yesOptionInput = page1.getByRole('radio', { name: 'Yes', exact: true }).first();
   await expect(yesOptionInput).toBeChecked();
   await page1.getByText('Authorized Agent\'s Authority').waitFor({ state: 'visible' });
   const fullTradingLabelText = page1.getByText('Full Trading Authority', { exact: true }).first();
   await fullTradingLabelText.click(); 
   const fullTradingOptionInput = page1.getByRole('radio', { name: 'Full Trading Authority', exact: true }).first();
   await expect(fullTradingOptionInput).toBeChecked();
console.log('Trading Authorizarion Information".');
  
//Trusted Contact infromation

    await page1.waitForLoadState('domcontentloaded');
            const contactAccordionBtn = page1.getByTitle('Trusted Contact Information'); 
    const trustedContactSection = page1
   .getByTitle('Trusted Contact Information')
        .locator('xpath=ancestor::section[1]');
            await expect(trustedContactSection).toBeVisible();
    const noLabelTextContact = trustedContactSection.getByText('No', { exact: true }).first();
    await noLabelTextContact.click(); 
    const noOptionInput = trustedContactSection.getByRole('radio', { name: 'No', exact: true }).first();
      console.log('option "No" Trusted Contact Information.');


//Affilations

const brokerageAccountsSection = page1
    .getByText('Does the client have any accounts at other brokerage firms?')
    .locator('xpath=ancestor::fieldset');  
await expect(brokerageAccountsSection).toBeVisible();
const noLabelText = brokerageAccountsSection.getByText('No', { exact: true }).first();
await noLabelText.click(); 
      console.log('Option "No" any accounts at other brokerage firms?.');

      const institutionalInvestorSection = page1  
 .getByText('Does the client qualify as an Institutional Investor?')
    .locator('xpath=ancestor::fieldset');
await expect(institutionalInvestorSection).toBeVisible();
const noLabelTextInvestor = institutionalInvestorSection.getByText('No', { exact: true }).first(); 
await noLabelTextInvestor.click(); 
console.log('option  "No" Does the client qualify as an Institutional Investor?')


const longQuestionText = 'Is the client or any relatives sharing the home employed by or otherwise associated with a stock exchange, a member firm of a stock exchange or FINRA, or a municipal securities dealer?';
const associatedPersonSection = page1  
    .getByText(longQuestionText)
    .locator('xpath=ancestor::fieldset'); 
await expect(associatedPersonSection).toBeVisible();
const noLabelTextAssociatedPerson = associatedPersonSection.getByText('No', { exact: true }).first();
await noLabelTextAssociatedPerson.click(); 
console.log('Option  "No" Is the client or any relatives sharing the home employed by or otherwise associated with a stock exchange.');

const secRule144QuestionText = 'Is the client or any relatives sharing the home, a policy making officer, director, a 10% shareholder, or otherwise considered an affiliate of a publicly traded company for purpose of SEC Rule 144?';
const secRuleSection = page1 
    .getByText(secRule144QuestionText)
    .locator('xpath=ancestor::fieldset');  
await expect(secRuleSection).toBeVisible();
const noLabelTextSEC = secRuleSection.getByText('No', { exact: true }).first();
await noLabelTextSEC.click(); 
console.log('Option  "No" Is the client or any relatives sharing the home "SEC Rule 144".');

const stoneXQuestionText = 'Is the client (or a relative) an employee or agent of StoneX Group or any StoneX affiliated company?';
const stoneXSection = page1  
    .getByText(stoneXQuestionText)
    .locator('xpath=ancestor::fieldset');
await expect(stoneXSection).toBeVisible();
const noLabelTextStoneX = stoneXSection.getByText('No', { exact: true }).first();
await noLabelTextStoneX.click(); 
console.log('Opción "No" Is the client (or a relative) an employee?.');

const multiCheckboxQuestionText = 'Please review the following and select all that apply:';
const selectionSection = page1 // Asume que tu objeto Page se llama 'page1'
    .getByText(multiCheckboxQuestionText)
    .locator('xpath=ancestor::fieldset');
await expect(selectionSection).toBeVisible();
const noneOfTheAboveLabel = selectionSection.getByText('None of the above', { exact: true }).first();
await noneOfTheAboveLabel.click(); 
console.log('Opción "None of the above" selected.');
console.log('capture all fields of  Affilations')

///Consolidated Audit trail (CAT) information
const noneOptionText = 'None of the defined customer types are applicable to this customer';
const caisQuestionText = 'CAIS Customer Type - Indicates the customer type to be used for Consolidated Audit Trail (CAT) Customer Account Information Systems (CAIS) reporting.';
const caisSection = page1  
    .getByText(caisQuestionText)
    .locator('xpath=ancestor::fieldset');
await expect(caisSection).toBeVisible();
const noLabelTextCAIS = caisSection.getByText(noneOptionText, { exact: true }).first();
await noLabelTextCAIS.click(); 
console.log('Consolidated Audit trail (CAT) information selected');

//KYC/AML Questions

const questionName = 'What is the account owner’s source of wealth?';
const selectElement = page1.getByRole('listbox', { name: questionName });
await expect(selectElement).toBeVisible();
await selectElement.selectOption({ label: 'Salary or wages' }); 
console.log('Opción "Salary or wages" selected.');
console.log('KYC/AML completed')

//Please describe in detail how wealth 
    const randomReason = generateRandomString(50);    
    const questionText1 = 'Please describe in detail how wealth was accumulated (if from inheritance, include name of the party granting the inheritance and relationship to beneficiary, amount inherited, and approximate year of inheritance.)';
    const reasonTextArea = page1.getByRole('textbox', { name: questionText1 });
    await expect(reasonTextArea).toBeVisible();
    await reasonTextArea.fill(randomReason); 
    console.log(`Random reasson: ${randomReason}`);


// annual gross
    const randomIncome = generateRandomNumber(5);
    const incomeInput = page1.getByRole('spinbutton', { 
        name: 'Annual Gross Income/Annual Revenue Generated' });
        
    await expect(incomeInput).toBeVisible();
    await incomeInput.fill(randomIncome);
    console.log(`Random Annual Gross: ${randomIncome}`);
//number of  years employed

    const yearsEmployedValue  = generateRandomNumber(2);
const yearsInput = page1.getByRole('spinbutton', { 
    name: 'Number of years employed /In Business' });
await expect(yearsInput).toBeVisible();
await yearsInput.fill(yearsEmployedValue.toString()); 
console.log(`Random"Number of years employed" : ${yearsEmployedValue}`);

await yearsInput.fill(yearsEmployedValue.toString()); 


//Is the account owner a sole proprietor 

await page1.locator('div.flowruntime-input', {
    hasText: '*Is the account owner a sole'
}).getByRole('combobox').selectOption('Yes');

//retail
const industrySelect = page1.locator('select[name="Industry_Category"]');
  await page1.getByRole('combobox', { name: 'If Yes, Select Industry Category' })
               .selectOption('Retail Trade');

await page1.getByRole('combobox', { name: 'If Yes, Select Industry Category' }).selectOption('Retail Trade');
console.log ('retail option')

///industry   subcategories

const dropdown = page1.getByLabel('*Industry Subcategories');

await dropdown.selectOption({ label: 'Shoe Retailers' });

//If the answer is yes to any of the above industries or activities, explain the role and the nature of the business and ownership percentage.
await page1.getByRole('combobox', { name: 'If Yes, Select Industry Category' }).waitFor({ state: 'visible' });
  const textareaLocator = page1.getByRole('textbox', { 
        name: 'If the answer is yes to any of the above industries or activities, explain the role and the nature of the business and ownership percentage.' 
    });
        await textareaLocator.waitFor({ state: 'visible' });
    const randomExplanation = generateRandomString(50);

    await textareaLocator.fill(randomExplanation);
    console.log(`explanation:´' ${randomExplanation}`);

    //complethe the test
    await page1.locator('footer.footerContainer .flow-button__NEXT button.slds-button_brand').click();

    await expect(page1.getByText('Oops, something just went wrong.')).toBeHidden();
console.log ('case failure ')

}); // Fin del test block

}); // Fin del describe block
