const constants = require('../utils/constants');

describe('Тесты бронирования билетов в кинотеатре', () => {

  test('HP1: Успешное бронирование билета на "Сталкер(1979)"', async () => {
    const { HP1 } = constants.TEST_DATA;
    console.log('🎬 Тест 1: Бронирование "Сталкер(1979)"');
    await page.goto(constants.URL);

    await commands.selectDay(HP1.day);
    await commands.selectMovie(HP1.movie);
    await commands.selectShowtime(HP1.time);
    const selectedSeat = await commands.selectAvailableSeat();
    await commands.bookTickets();

    const isConfirmed = await commands.verifyBookingConfirmation(HP1.movie);
    expect(isConfirmed).toBe(true);

    const hallName = await commands.getHallName();
    expect(hallName).toBe(HP1.hall);

    const time = await commands.getShowtime();
    expect(time).toBe(HP1.time);

    console.log('✅ Тест 1 пройден успешно!');
  }, 30000);

  test('HP2: Успешное бронирование билета на "Ведьмак"', async () => {
    const { HP2 } = constants.TEST_DATA;
    console.log('🎬 Тест 2: Бронирование "Ведьмак"');
    await page.goto(constants.URL);

    await commands.selectDay(HP2.day);
    await commands.selectMovie(HP2.movie);
    await commands.selectShowtime(HP2.time);
    const selectedSeat = await commands.selectAvailableSeat();
    await commands.bookTickets();

    const isConfirmed = await commands.verifyBookingConfirmation(HP2.movie);
    expect(isConfirmed).toBe(true);

    const hallName = await commands.getHallName();
    expect(hallName).toBe(HP2.hall);

    console.log('✅ Тест 2 пройден успешно!');
  }, 30000);

  test('SP: Кнопка бронирования должна быть неактивна без выбора места', async () => {
    const { SP } = constants.TEST_DATA;
    console.log('🎬 Тест 3: Sad Path - проверка неактивной кнопки');
    await page.goto(constants.URL);

    await commands.selectDay(SP.day);
    await commands.selectMovie(SP.movie);
    await commands.selectShowtime(SP.time);

    await page.waitForSelector('.buying-scheme__wrapper', { timeout: 10000 });
    await commands.delay(1000);

    await page.waitForSelector('button.acceptin-button', { timeout: 5000 });
    const isDisabled = await page.$eval('button.acceptin-button', btn => btn.disabled);

    expect(isDisabled).toBe(true);

    const currentUrl = page.url();
    expect(currentUrl).toContain('hall.php');

    console.log('✅ Тест 3 пройден: кнопка неактивна как и ожидалось');
  }, 20000);
});