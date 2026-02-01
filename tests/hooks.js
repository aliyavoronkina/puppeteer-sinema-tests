const puppeteer = require('puppeteer');
const CustomCommands = require('./commands');

let browser;
let page;
let commands;

beforeAll(async () => {
  console.log('🚀 Инициализация тестовой среды Jest...');
  browser = await puppeteer.launch({
    headless: false,
    slowMo: 50,
    defaultViewport: null,
    args: ['--start-maximized']
  });
});

afterAll(async () => {
  console.log('🛑 Завершение тестовой среды Jest...');
  if (browser) {
    await browser.close();
  }
});

beforeEach(async () => {
  page = await browser.newPage();
  commands = new CustomCommands(page);

  global.page = page;
  global.commands = commands;

  console.log('--- Начало нового теста Jest ---');
});

afterEach(async () => {
  if (page) {
    await page.close();
  }
  console.log('--- Конец теста Jest ---\n');
});

module.exports = {
  browser,
  page,
  commands
};