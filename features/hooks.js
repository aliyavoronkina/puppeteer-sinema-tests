const { Before, After, setDefaultTimeout } = require('@cucumber/cucumber');
const puppeteer = require('puppeteer');
const CustomCommands = require('../tests/commands');

// Устанавливаем таймаут 30 секунд для всех шагов
setDefaultTimeout(30 * 1000);

Before(async function () {
  console.log('🚀 Инициализация для Cucumber сценария...');

  this.browser = await puppeteer.launch({
    headless: false,
    slowMo: 100,
    defaultViewport: null,
    args: ['--start-maximized']
  });

  this.page = await this.browser.newPage();
  this.commands = new CustomCommands(this.page);

  await this.page.goto('https://qamid.tmweb.ru/client/index.php');
  console.log('✅ Сайт открыт');
});

After(async function () {
  console.log('🛑 Завершение Cucumber сценария...');
  if (this.browser) {
    await this.browser.close();
  }
});