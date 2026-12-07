import { fillInput } from './fillInput';
import { pasteInto } from '../support/inputHelpers';

const SEL = {
  // Вкладка та панель кроку 1 (MUI генерує динамічний префікс mui-p-XXXXX)
  tab1: 'button[id$="-T-1"]',
  panel1: 'div[id$="-P-1"]',
  selectedService:
    '[data-testid="div-service-customSelectWithSearch"], [data-testid="div-wrapper-customSelectWithSearch"]',

  // Telegram-банер, який перекриває праву частину календаря
  telegramBannerClose: '[data-testid="completeTenderRectangle"] [data-testid="crossButton"]',

  // Поля основної форми
  nextButton: 'button[data-testid="nextButton"]',
  name: 'input[data-testid="custom-input"][placeholder="Введіть назву тендера"]',
  service: 'input[data-testid="input-customSelectWithSearch"]',
  serviceClear:
    '[data-testid="div-wrapper-customSelectWithSearch"] [data-testid="closeButton"], [data-testid="div-service-customSelectWithSearch"] [data-testid="closeButton"]',
  serviceOption: '[data-testid="item-customSelectWithSearch"]',
  datePickerInput: '[data-testid="datePicker"] input',
  calendarPopup: '.react-datepicker',
  calendarNextMonth: '.react-datepicker__navigation--next',
  calendarEnabledDay:
    '.react-datepicker__day:not(.react-datepicker__day--outside-month):not(.react-datepicker__day--disabled)',
  calendarDisabledDay:
    '.react-datepicker__day.react-datepicker__day--disabled:not(.react-datepicker__day--outside-month)',
  calendarEnabledTime: '.react-datepicker__time-list-item:not(.react-datepicker__time-list-item--disabled)',
  budget: 'input[data-testid="custom-input"][placeholder="Наприклад, 10 000"]',
  locationInput: 'label[data-testid="mapLabel"]',
  locationButton: 'span[data-testid="choseOnMap"]',
  mapClose: '[class*="MapPopup_header"] [data-testid="crossIcon"]',
  mapConfirm: '[class*="MapPopup_btns"] [class*="ItemButtons_darkBlueBtn"]',
  mapCanvas: '#map',
  description: 'textarea[data-testid="textAreaInput"]',

  fieldError:
    '[data-testid="errorMessage"]:not([class*="errorNone"]), [data-testid="errorDescr"]:not([class*="errorNone"]), [class*="errorMessage"], [class*="errorDescr"]:not([class*="errorNone"]), [class*="errorText"], [class*="DateContainer_error"]:not([class*="errorNone"]), [class*="_error__"]',
};

export const ERR = {
  nameShort: 'Назва має містити щонайменше 10 символів',
  required: 'Це поле обов’язкове',
  invalidPlace: 'Виберіть коректне місце на мапі України',
  descShort: /Опис має містити (щонайменше|не менше) 40 символів/,
  period24h: 'Період між датами подання пропозицій має бути більшим за добу',
  serviceNotFound: /На жаль, послугу[\s\S]*не знайдено в нашій базі/,
};

class CreateTenderPage {
  getTab1() { return cy.get(SEL.tab1); }
  getPanel1() { return cy.get(SEL.panel1); }
  getName() { return cy.get(SEL.name); }
  getService() { return cy.get(SEL.service); }
  getServiceClear() { return cy.get(SEL.serviceClear); }

  // Початок = eq(0), Закінчення = eq(1), Період виконання робіт = eq(2)
  getStartDate() { return cy.get(SEL.datePickerInput).eq(0); }
  getEndDate() { return cy.get(SEL.datePickerInput).eq(1); }
  getWorkPeriod() { return cy.get(SEL.datePickerInput).eq(2); }
  getCalendar() { return cy.get(SEL.calendarPopup); }
  getSelectedService() { return cy.get(SEL.selectedService).first(); }

  getBudget() { return cy.get(SEL.budget); }
  getLocation() { return cy.get(SEL.locationInput); }
  getMapCanvas() { return cy.get(SEL.mapCanvas).first(); }
  getDescription() { return cy.get(SEL.description); }
  getNextButton() { return cy.contains(SEL.nextButton, 'Далі'); }

  next(): void {
    this.closeCalendarIfOpen();
    this.getNextButton().click();
  }

  closeTelegramBannerIfVisible(): void {
    cy.get('body').then(($body) => {
      if ($body.find(SEL.telegramBannerClose).is(':visible')) {
        cy.get(SEL.telegramBannerClose).click();
      }
    });
  }

  closeCalendarIfOpen(): void {
    cy.get('body').then(($body) => {
      if ($body.find(SEL.calendarPopup).is(':visible')) {
        cy.get('body').type('{esc}');
      }
    });
  }

  expectError(text: string | RegExp): void {
    const visibleErrors = SEL.fieldError
      .split(',')
      .map((s) => `${s.trim()}:visible`)
      .join(', ');

    cy.contains(visibleErrors, text)
      .should('be.visible')
      .and(($e) => {
        const rect = $e[0].getBoundingClientRect();
        expect(rect.top, 'error is inside the viewport').to.be.within(-5, Cypress.config('viewportHeight'));
      });
  }

  expectNoErrors(): void {
    cy.get('body').then(($body) => {
      if ($body.find(SEL.fieldError).length > 0) {
        cy.get(SEL.fieldError).should('not.be.visible');
      }
    });
  }

  fillName(v: string) {
    fillInput(SEL.name, v);
    this.getName().blur();
  }

  pasteName(v: string) {
    pasteInto(SEL.name, v);
    this.getName().blur();
  }

  fillService(v: string) { fillInput(SEL.service, v); }
  pasteService(v: string) { pasteInto(SEL.service, v); }

  chooseService(query: string, option = query): void {
    fillInput(SEL.service, query);
    cy.contains(SEL.serviceOption, option).should('be.visible').click();
  }

  clearService(): void { this.getServiceClear().click(); }

  private pickTimeIfOpen(position: 'first' | 'last' = 'last'): void {
    cy.get('body').then(($body) => {
      const $cal = $body.find(SEL.calendarPopup);
      if (!$cal.is(':visible')) return;
      const $times = $cal.find(SEL.calendarEnabledTime);
      if ($times.length > 0) {
        cy.wrap(position === 'first' ? $times.first() : $times.last()).click({ force: true });
      }
    });
  }

  // Найближча доступна дата + перший доступний час (00:00) -> менше 24 год від "Початок"
  pickLessThan24hEndDate(): void {
    this.closeCalendarIfOpen();
    this.getEndDate().click();
    cy.get(SEL.calendarPopup).should('be.visible');
    cy.get(SEL.calendarEnabledDay).first().click();

    cy.get('body').then(($body) => {
      const $cal = $body.find(SEL.calendarPopup);
      if (!$cal.is(':visible')) return;
      const $times = $cal.find(SEL.calendarEnabledTime);
      if ($times.length > 0) {
        cy.wrap($times.first()).click({ force: true });
      } else {
        cy.get(SEL.calendarEnabledDay).eq(1).click();
        this.pickTimeIfOpen('first');
      }
    });
  }

  // Спроба клікнути недоступну (disabled) дату
  tryPickDisabledDay(field: 'endDate' | 'workPeriod'): void {
    this.closeCalendarIfOpen();
    (field === 'endDate' ? this.getEndDate() : this.getWorkPeriod()).click();
    cy.get(SEL.calendarPopup).should('be.visible').then(($cal) => {
      const $disabled = $cal.find(SEL.calendarDisabledDay);
      if ($disabled.length > 0) {
        cy.wrap($disabled.last()).click({ force: true });
      }
    });
  }

  // Валідна дата "Закінчення" (24+ години від "Початок", +2 дні)
  pickValidEndDate(): void {
    this.closeCalendarIfOpen();
    this.getEndDate().click();
    cy.get(SEL.calendarPopup).should('be.visible').then(($cal) => {
      const $enabled = $cal.find(SEL.calendarEnabledDay);
      if ($enabled.length > 2) {
        cy.wrap($enabled.eq(2)).click();
      } else {
        cy.get(SEL.calendarNextMonth).click();
        cy.get(SEL.calendarEnabledDay).eq(2).click();
      }
    });
    this.pickTimeIfOpen('last');
  }

  clearWorkPeriodIfNeeded(): void {
    this.getWorkPeriod().then(($el) => {
      if ($el.val()) {
        cy.wrap($el).clear({ force: true });
      }
    });
  }

  // Вибір 1 дати або діапазону з двох однакових дат у "Період виконання робіт"
  pickWorkPeriod(clicks: 1 | 2): void {
    this.closeCalendarIfOpen();
    this.getWorkPeriod().click();
    cy.get(SEL.calendarPopup).should('be.visible').then(($cal) => {
      if ($cal.find(SEL.calendarEnabledDay).length === 0) {
        cy.get(SEL.calendarNextMonth).click();
      }
      cy.get(SEL.calendarEnabledDay).first().click();

      if (clicks === 2) {
        cy.get('body').then(($body) => {
          if ($body.find(SEL.calendarPopup).is(':visible')) {
            cy.get(SEL.calendarEnabledDay).first().click();
          }
        });
      }
    });
  }

  fillBudget(v: string) {
    fillInput(SEL.budget, v);
    this.getBudget().blur();
  }

  pasteBudget(v: string) {
    pasteInto(SEL.budget, v);
    this.getBudget().blur();
  }

  openMap(): void { cy.get(SEL.locationButton).click(); }
  closeMap(): void { cy.get(SEL.mapClose).click(); }
  confirmMap(): void { cy.contains(SEL.mapConfirm, 'Підтвердити вибір').click(); }

  clickMap(x: number, y: number): void {
    this.getMapCanvas().click(x, y, { force: true });
  }

  fillDescription(v: string) {
    fillInput(SEL.description, v);
    this.getDescription().blur();
  }

  pasteDescription(v: string) {
    pasteInto(SEL.description, v);
    this.getDescription().blur();
  }
}

export default new CreateTenderPage();