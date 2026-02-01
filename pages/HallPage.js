class HallPage {
  constructor(page) {
    this.page = page;
  }

  async getAvailableSeats() {
    // Ищем все свободные места (стандартные или VIP)
    return await this.page.$$eval(
      ".buying-scheme__chair_standart, .buying-scheme__chair_vip",
      (seats, rows) => {
        return seats.map((seat) => {
          const rowElement = seat.closest(".buying-scheme__row");
          const rowIndex =
            Array.from(rowElement.parentNode.children).indexOf(rowElement) + 1;
          const seatIndex = Array.from(rowElement.children).indexOf(seat) + 1;
          return {
            row: rowIndex,
            seat: seatIndex,
            isVip: seat.classList.contains("buying-scheme__chair_vip"),
          };
        });
      },
    );
  }

  async selectSeat(row, seat) {
    // Выбираем конкретное место
    const seatSelector = `//div[@class='buying-scheme__row'][${row}]//span[contains(@class, 'buying-scheme__chair')][${seat}]`;
    await this.page.waitForXPath(seatSelector);
    const [seatElement] = await this.page.$x(seatSelector);

    // Проверяем, что место свободно
    const isTaken = await seatElement.evaluate((el) =>
      el.classList.contains("buying-scheme__chair_taken"),
    );

    if (isTaken) {
      throw new Error(`Место ${row}/${seat} уже занято`);
    }

    await seatElement.click();
    await this.page.waitForTimeout(300);
  }

  async selectRandomAvailableSeat() {
    const availableSeats = await this.getAvailableSeats();
    if (availableSeats.length === 0) {
      throw new Error("Нет свободных мест");
    }

    // Берем первое свободное место
    const firstSeat = availableSeats[0];
    await this.selectSeat(firstSeat.row, firstSeat.seat);
    return firstSeat;
  }

  async bookSelectedSeats() {
    // Проверяем активность кнопки
    const buttonSelector = "button.acceptin-button";
    await this.page.waitForSelector(buttonSelector);

    const isDisabled = await this.page.$eval(
      buttonSelector,
      (btn) => btn.disabled,
    );
    if (isDisabled) {
      throw new Error("Кнопка бронирования неактивна");
    }

    await this.page.click(buttonSelector);
    await this.page.waitForNavigation({ waitUntil: "networkidle0" });
  }
}

module.exports = HallPage;
