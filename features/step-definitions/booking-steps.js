const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('expect');

Given('я открываю сайт кинотеатра', async function () {
  console.log('✅ Шаг: Сайт открыт');
});

// Шаги с "Когда"
When('я выбираю дату {string}', async function (day) {
  await this.commands.selectDay(day);
});

When('я выбираю фильм {string}', async function (movie) {
  await this.commands.selectMovie(movie);
});

When('я выбираю время сеанса {string}', async function (time) {
  await this.commands.selectShowtime(time);
});

// Увеличиваем таймаут для выбора места
When('я выбираю свободное место', { timeout: 30 * 1000 }, async function () {
  await this.commands.selectAvailableSeat();
});

When('я нажимаю кнопку бронирования', async function () {
  await this.commands.bookTickets();
});

// Шаги с "И я" (для feature файла)
When('и я выбираю дату {string}', async function (day) {
  await this.commands.selectDay(day);
});

When('и я выбираю фильм {string}', async function (movie) {
  await this.commands.selectMovie(movie);
});

When('и я выбираю время сеанса {string}', async function (time) {
  await this.commands.selectShowtime(time);
});

// Увеличиваем таймаут
When('и я выбираю свободное место', { timeout: 30 * 1000 }, async function () {
  await this.commands.selectAvailableSeat();
});

When('и я нажимаю кнопку бронирования', async function () {
  await this.commands.bookTickets();
});

// Проверочные шаги
Then('я вижу подтверждение бронирования', async function () {
  await this.page.waitForSelector('.ticket__check-title', { timeout: 15000 });
  const title = await this.page.$eval('.ticket__check-title', el => el.textContent.trim());
  expect(title).toContain('Вы выбрали билеты');
});

Then('в подтверждении указан фильм {string}', async function (movie) {
  const actualMovie = await this.page.$eval('.ticket__title', el => el.textContent.trim());
  expect(actualMovie).toContain(movie.replace(/"/g, ''));
});

Then('указан зал {string}', async function (hall) {
  const actualHall = await this.page.$eval('.ticket__hall', el => el.textContent.trim());
  expect(actualHall).toBe(hall);
});

Then('кнопка бронирования должна быть неактивна', async function () {
  await this.page.waitForSelector('button.acceptin-button', { timeout: 5000 });
  const isDisabled = await this.page.$eval('button.acceptin-button', btn => btn.disabled);
  expect(isDisabled).toBe(true);
});

Then('я остаюсь на странице выбора мест', async function () {
  const url = this.page.url();
  expect(url).toContain('hall.php');
});