class MainPage {
  constructor(page) {
    this.page = page;
  }

  async navigate() {
    await this.page.goto("https://qamid.tmweb.ru/client/index.php", {
      waitUntil: "networkidle2",
    });
  }

  async selectDay(dayNumber) {
    // Ищем день по номеру (1-7)
    const daySelector = `//a[contains(@class, 'page-nav__day')]//span[@class='page-nav__day-number' and text()='${dayNumber}']/..`;
    await this.page.waitForXPath(daySelector);
    const [dayElement] = await this.page.$x(daySelector);
    await dayElement.click();
  }

  async selectMovie(movieTitle) {
    // Убираем кавычки для поиска
    const cleanTitle = movieTitle.replace(/"/g, "");
    const movieSelector = `//h2[@class='movie__title' and contains(text(), '${cleanTitle}')]`;
    await this.page.waitForXPath(movieSelector);
    const [movieElement] = await this.page.$x(movieSelector);

    // Прокручиваем к фильму
    await movieElement.evaluate((el) => el.scrollIntoView());
    await this.page.waitForTimeout(500);
  }

  async selectShowtime(time) {
    const timeSelector = `//a[@class='movie-seances__time' and text()='${time}']`;
    await this.page.waitForXPath(timeSelector);
    const [timeElement] = await this.page.$x(timeSelector);
    await timeElement.click();

    // Ждем перехода
    await this.page.waitForNavigation({ waitUntil: "networkidle0" });
  }
}

module.exports = MainPage;
