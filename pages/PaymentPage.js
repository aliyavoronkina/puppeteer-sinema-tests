class PaymentPage {
  constructor(page) {
    this.page = page;
  }

  async getBookingConfirmation() {
    // Ждем появления страницы подтверждения
    await this.page.waitForSelector(".ticket__check-title", { timeout: 10000 });

    const details = await this.page.evaluate(() => {
      const getDetail = (className) => {
        const el = document.querySelector(`.ticket__details.${className}`);
        return el ? el.textContent.trim() : "";
      };

      return {
        movie: getDetail("ticket__title"),
        seats: getDetail("ticket__chairs"),
        hall: getDetail("ticket__hall"),
        time: getDetail("ticket__start"),
        cost: getDetail("ticket__cost") + " руб.",
      };
    });

    return details;
  }

  async clickGetBookingCode() {
    const buttonSelector = "button.acceptin-button";
    await this.page.waitForSelector(buttonSelector);
    await this.page.click(buttonSelector);
    await this.page.waitForNavigation({ waitUntil: "networkidle0" });
  }

  async hasQRCode() {
    try {
      await this.page.waitForSelector(".ticket__info-qr", { timeout: 5000 });
      return true;
    } catch {
      return false;
    }
  }

  async takeScreenshot(name) {
    await this.page.screenshot({
      path: `./screenshots/${name}-${Date.now()}.png`,
      fullPage: true,
    });
  }
}

module.exports = PaymentPage;
