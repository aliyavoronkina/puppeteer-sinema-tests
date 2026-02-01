const constants = require('../utils/constants');

class CustomCommands {
  constructor(page) {
    this.page = page;
  }

  async delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async selectDay(dayNumber) {
    const selector = 'a.page-nav__day span.page-nav__day-number';
    await this.page.waitForSelector(selector);

    const dayElements = await this.page.$$(selector);
    for (const element of dayElements) {
      const text = await this.page.evaluate(el => el.textContent.trim(), element);
      if (text === dayNumber) {
        await element.click();
        console.log(`✅ Выбран день: ${dayNumber}`);
        await this.delay(500);
        return;
      }
    }
    throw new Error(`День с номером ${dayNumber} не найден`);
  }

  async selectMovie(movieTitle) {
    const cleanTitle = movieTitle.replace(/"/g, '');
    await this.page.waitForSelector('h2.movie__title');

    const movieElements = await this.page.$$('h2.movie__title');
    for (const element of movieElements) {
      const text = await this.page.evaluate(el => el.textContent.trim(), element);
      if (text.includes(cleanTitle)) {
        await element.evaluate(el => el.scrollIntoView());
        await this.delay(500);
        console.log(`✅ Выбран фильм: ${movieTitle}`);
        return;
      }
    }
    throw new Error(`Фильм "${movieTitle}" не найден`);
  }

  async selectShowtime(time) {
    await this.page.waitForSelector('a.movie-seances__time');

    const timeElements = await this.page.$$('a.movie-seances__time');
    for (const element of timeElements) {
      const text = await this.page.evaluate(el => el.textContent.trim(), element);
      if (text === time) {
        console.log(`🕒 Нажимаю на время: ${time}`);
        await element.click();
        await this.page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 10000 }).catch(() => {
          console.log('Навигация не произошла, продолжаем...');
        });
        await this.delay(1000);
        console.log(`✅ Выбрано время: ${time}`);
        return;
      }
    }
    throw new Error(`Время сеанса ${time} не найдено`);
  }

  async selectAvailableSeat() {
    await this.page.waitForSelector('.buying-scheme__chair_standart', { timeout: 10000 });
    await this.delay(1000);

    const availableSeats = await this.page.$$('.buying-scheme__chair_standart:not(.buying-scheme__chair_taken)');

    if (availableSeats.length === 0) {
      const vipSeats = await this.page.$$('.buying-scheme__chair_vip:not(.buying-scheme__chair_taken)');
      if (vipSeats.length === 0) {
        throw new Error('Нет свободных мест');
      }
      const seat = vipSeats[0];
      await seat.click();
      await this.delay(300);

      const seatInfo = await this.page.evaluate(element => {
        const row = element.closest('.buying-scheme__row');
        const rowIndex = Array.from(row.parentNode.children).indexOf(row) + 1;
        const seatIndex = Array.from(row.children).indexOf(element) + 1;
        return { row: rowIndex, seat: seatIndex, isVip: true };
      }, seat);

      console.log(`✅ Выбрано VIP место: ${seatInfo.row}/${seatInfo.seat}`);
      return seatInfo;
    }

    const seat = availableSeats[0];
    await seat.click();
    await this.delay(300);

    const seatInfo = await this.page.evaluate(element => {
      const row = element.closest('.buying-scheme__row');
      const rowIndex = Array.from(row.parentNode.children).indexOf(row) + 1;
      const seatIndex = Array.from(row.children).indexOf(element) + 1;
      return { row: rowIndex, seat: seatIndex, isVip: false };
    }, seat);

    console.log(`✅ Выбрано место: ${seatInfo.row}/${seatInfo.seat}`);
    return seatInfo;
  }

  async bookTickets() {
    await this.page.waitForSelector('button.acceptin-button', { timeout: 5000 });
    const isDisabled = await this.page.$eval('button.acceptin-button', btn => btn.disabled);

    if (isDisabled) {
      throw new Error('Кнопка бронирования неактивна');
    }

    console.log('🔄 Нажимаю кнопку "Забронировать"...');
    await this.page.click('button.acceptin-button');

    await this.page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 10000 }).catch(() => {
      console.log('Навигация не произошла, проверяем текущую страницу...');
    });

    await this.delay(1000);
    console.log('✅ Билеты забронированы');
  }

  async verifyBookingConfirmation(expectedMovie) {
    await this.page.waitForSelector('.ticket__check-title', { timeout: 15000 });
    const movieTitle = await this.page.$eval('.ticket__title', el => el.textContent.trim());

    if (!movieTitle.includes(expectedMovie.replace(/"/g, ''))) {
      throw new Error(`Ожидался фильм "${expectedMovie}", но получен "${movieTitle}"`);
    }

    console.log(`✅ Бронирование подтверждено для фильма: ${movieTitle}`);
    return true;
  }

  async getHallName() {
    try {
      await this.page.waitForSelector('.ticket__hall', { timeout: 5000 });
      return await this.page.$eval('.ticket__hall', el => el.textContent.trim());
    } catch {
      return 'Неизвестный зал';
    }
  }

  async getShowtime() {
    try {
      await this.page.waitForSelector('.ticket__start', { timeout: 5000 });
      return await this.page.$eval('.ticket__start', el => el.textContent.trim());
    } catch {
      return 'Неизвестное время';
    }
  }
}

module.exports = CustomCommands;