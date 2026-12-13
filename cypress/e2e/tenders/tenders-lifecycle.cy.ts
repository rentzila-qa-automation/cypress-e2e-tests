import ownerTendersPage from '../../pages/OwnerTendersPage';
import createTenderPage, { ERR } from '../../pages/CreateTenderPage';
import { RESTRICTED_SYMBOLS } from '../../support/inputHelpers';

const VALID = {
  name: 'Перевезення зерна',
  service: 'Перевезення урожаю',
  budget: '1',
  description: 'Цей тендер надає послуги з перевезення зерна',
};

const CREATE_TENDER_PATH = '/create-tender/';

describe('G6 Tender Lifecycle', () => {
  describe('Create tender (ФОП / Юридична особа)', () => {
    beforeEach(() => {
      cy.loginAs('tenderOwner');
      ownerTendersPage.open();
    });

    it('C231 Create tender (main form fields validation)', () => {
      // Страховка: запит на створення тендера не має відправлятись
      cy.intercept('POST', '**/api/tenders/**').as('createTenderRequest');

      // 1. Відкриття сторінки створення тендера (Основна інформація)
      ownerTendersPage.clickCreateTender();
      createTenderPage.closeTelegramBannerIfVisible();
      createTenderPage.getTab1().should('contain.text', 'Основна інформація');
      createTenderPage.getPanel1().should('be.visible');

      // 2. Порожня форма: кожна помилка перевіряється під своїм полем
      createTenderPage.next();
      createTenderPage.expectError('name', ERR.nameShort);
      createTenderPage.expectError('service', ERR.required);
      createTenderPage.expectError('endDate', ERR.required);
      createTenderPage.expectError('budget', ERR.required);
      createTenderPage.expectError('location', ERR.invalidPlace);
      createTenderPage.expectError('description', ERR.descShort);

      // 3. Валідація поля "Назва тендера"
      createTenderPage.fillName('');
      createTenderPage.next();
      createTenderPage.expectError('name', ERR.nameShort);

      createTenderPage.fillName('Tender na'); // 9 символів
      createTenderPage.next();
      createTenderPage.expectError('name', ERR.nameShort);

      RESTRICTED_SYMBOLS.forEach((s) => {
        createTenderPage.fillName(`Tender name ${s}`);
        createTenderPage.getName().should('have.value', 'Tender name ');
      });
      createTenderPage.pasteName('Tender name >');
      createTenderPage.getName().should('have.value', 'Tender name ');

      createTenderPage.fillName(`${'Tendername'.repeat(7)}1`); // 71 символ -> 70
      createTenderPage.getName().invoke('val').should('have.length', 70);
      createTenderPage.fillName(VALID.name);
      createTenderPage.getName().should('have.value', VALID.name);
      createTenderPage.expectNoError('name');

      // 4. Валідація поля "Знайдіть послугу, яку необхідно виконати"
      createTenderPage.chooseService(VALID.service);
      createTenderPage.clearService();
      createTenderPage.getServiceClear().should('not.exist');
      createTenderPage.getService().should('have.value', '');
      createTenderPage.next();
      createTenderPage.expectError('service', ERR.required);

      RESTRICTED_SYMBOLS.forEach((s) => {
        createTenderPage.fillService(`${VALID.service} ${s}`);
        createTenderPage.getService().should('have.value', `${VALID.service} `);
      });

      createTenderPage.fillService(`${'Перевезення урожаююю'.repeat(5)}1`); // 101 символ -> 100
      createTenderPage.getService().invoke('val').should('have.length', 100);
      cy.contains(ERR.serviceNotFound).should('be.visible');

      createTenderPage.fillService('');
      createTenderPage.pasteService(`${VALID.service} >`);
      createTenderPage.getService().should('have.value', `${VALID.service} `);
      createTenderPage.chooseService(VALID.service);

      // 5. Валідація поля "Закінчення"
      createTenderPage.pickLessThan24hEndDate();
      createTenderPage.next();
      createTenderPage.expectError('endDate', ERR.period24h);

      createTenderPage.getEndDate().invoke('val').then((prevDate) => {
        createTenderPage.tryPickDisabledDay('endDate');
        createTenderPage.getCalendar().should('be.visible');
        createTenderPage.getEndDate().should('have.value', prevDate);
      });

      createTenderPage.pickValidEndDate();
      createTenderPage.getWorkPeriod().should('be.visible');
      createTenderPage.expectNoError('endDate');

      // 6. Валідація поля "Період виконання робіт"
      // Бюджет на цьому етапі ще порожній, тому помилки перевіряються саме в блоці "workPeriod"
      createTenderPage.clearWorkPeriodIfNeeded();
      createTenderPage.next();
      createTenderPage.expectError('workPeriod', ERR.required);

      createTenderPage.tryPickDisabledDay('workPeriod');
      createTenderPage.next();
      createTenderPage.expectError('workPeriod', ERR.required);

      createTenderPage.pickWorkPeriod(1);
      createTenderPage.next();
      createTenderPage.expectError('workPeriod', ERR.required);

      createTenderPage.pickWorkPeriod(2);
      createTenderPage.getWorkPeriod()
        .invoke('val')
        .should('match', /\d{2}\.\d{2}\.\d{4}\s*-\s*\d{2}\.\d{2}\.\d{4}/);
      createTenderPage.expectNoError('workPeriod');

      // 7. Валідація поля "Оголошений бюджет"
      createTenderPage.fillBudget('');
      createTenderPage.next();
      createTenderPage.expectError('budget', ERR.required);

      RESTRICTED_SYMBOLS.concat('a').forEach((s) => {
        createTenderPage.fillBudget(s);
        createTenderPage.getBudget().should('have.value', '');
      });
      createTenderPage.pasteBudget('a<>');
      createTenderPage.getBudget().should('have.value', '');

      createTenderPage.fillBudget('9999999991');
      createTenderPage.getBudget().should('have.value', '999999999');

      createTenderPage.fillBudget('');
      createTenderPage.pasteBudget('1111111110');
      createTenderPage.getBudget().should('have.value', '111111111');
      createTenderPage.fillBudget(VALID.budget);
      createTenderPage.getBudget().should('have.value', VALID.budget);
      createTenderPage.expectNoError('budget');

      // 8. Валідація поля "Додаткова інформація"
      createTenderPage.fillDescription('');
      createTenderPage.next();
      createTenderPage.expectError('description', ERR.descShort);

      createTenderPage.fillDescription('Цей тендер надає послуги з перевезення.'); // 39 символів
      createTenderPage.next();
      createTenderPage.expectError('description', ERR.descShort);

      RESTRICTED_SYMBOLS.forEach((s) => {
        createTenderPage.fillDescription(`Цей тендер надає послуги з перевезення урожаю ${s}`);
        createTenderPage.getDescription().should('have.value', 'Цей тендер надає послуги з перевезення урожаю ');
      });
      RESTRICTED_SYMBOLS.forEach((s) => {
        createTenderPage.pasteDescription(`Цей тендер надає послуги з перевезення урожаю ${s}`);
        createTenderPage.getDescription().should('have.value', 'Цей тендер надає послуги з перевезення урожаю ');
      });
      createTenderPage.fillDescription(VALID.description);
      createTenderPage.getDescription().should('have.value', VALID.description);
      createTenderPage.expectNoError('description');

      // 9. Валідація поля "Місце виконання робіт на карті" (локація ще не вибрана -> не перекине на крок 2)
      createTenderPage.getLocation()
        .should('have.prop', 'tagName', 'LABEL')
        .and('have.text', 'Виберіть на мапі');

      createTenderPage.openMap();
      createTenderPage.getMapCanvas().should('be.visible');
      createTenderPage.closeMap();
      createTenderPage.next();
      createTenderPage.expectError('location', ERR.invalidPlace);
      createTenderPage.getPanel1().should('be.visible');
      createTenderPage.getLocation().should('have.text', 'Виберіть на мапі');

      createTenderPage.openMap();
      createTenderPage.clickMap(300, 300);
      createTenderPage.confirmMap();
      createTenderPage.getLocation().should('not.have.text', 'Виберіть на мапі');

      // 10. Фінальна перевірка заповненої основної форми без переходу на "Документація"
      createTenderPage.getPanel1().should('be.visible');
      createTenderPage.getName().should('have.value', VALID.name);
      createTenderPage.getSelectedService().should('contain.text', VALID.service);
      createTenderPage.getEndDate().invoke('val').should('not.be.empty');
      createTenderPage.getWorkPeriod()
        .invoke('val')
        .should('match', /\d{2}\.\d{2}\.\d{4}\s*-\s*\d{2}\.\d{2}\.\d{4}/);
      createTenderPage.getBudget().should('have.value', VALID.budget);
      createTenderPage.getDescription().should('have.value', VALID.description);
      createTenderPage.expectNoErrors();
      createTenderPage.getNextButton().should('be.visible').and('be.enabled');
      cy.get('@createTenderRequest.all').should('have.length', 0);
    });
  });

  describe('Private person', () => {
    beforeEach(() => {
      // Назву ролі звірити з README (список ролей cy.loginAs)
      cy.loginAs('user');
    });

    it('C561 Verify "Приватна особа" can\'t create tender', () => {
      ownerTendersPage.open();
      cy.get('body').should('be.visible');
      ownerTendersPage.getCreateTenderButton().should('not.exist');

      cy.visit(CREATE_TENDER_PATH, { failOnStatusCode: false });
      createTenderPage.getName().should('not.exist');
    });
  });
});