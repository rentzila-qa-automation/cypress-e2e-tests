import BasePage from './BasePage';

const TEXT = {
  createTender: 'Створити тендер',
};

class OwnerTendersPage extends BasePage {
  protected readonly path = '/owner-tenders-page/';

  // TODO: замінити на data-testid, коли локатор кнопки буде зібраний (поки пошук за текстом)
  getCreateTenderButton() {
    return cy.contains('button, a', TEXT.createTender);
  }

  clickCreateTender(): void {
    this.getCreateTenderButton().should('be.visible').click();
  }
}

export default new OwnerTendersPage();