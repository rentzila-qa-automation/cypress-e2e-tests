import BasePage from './BasePage';
import { fillInput } from './fillInput';

const SEL = {
  searchInput: 'main [data-testid="searchInput"]',
  mapButton: '[data-testid="mapButton"]',
  serviceTabs: '[data-testid^="services__"]',
  serviceItems: '[data-testid^="service__"]',
  equipmentTabs: '[data-testid^="specialEquipment__"]',
  equipmentItems: '[data-testid^="category__"]',
  telegramBannerClose: '[data-testid="crossButton"]',
  consultationForm: 'form[class*="ConsultationForm_form"]',
  consultationName: 'input[name="name"]',
  consultationPhone: '#mobile',
  consultationSubmit: 'form[class*="ConsultationForm_form"] button',
  consultationNameError: '[class*="ConsultationForm_name"] [class*="ConsultationForm_error_message"]',
  consultationPhoneError: '[class*="ConsultationForm_phone"] [class*="ConsultationForm_error_message"]',
};

const HERO_TITLE_TEXT = 'Сервіс пошуку послуг спецтехніки';

export const CONSULTATION_ERROR_CLASS = 'ConsultationForm_error__';

class HomePage extends BasePage {
  protected readonly path = '/';

  getHeroTitle() {
    return cy.contains(HERO_TITLE_TEXT);
  }

  getSearchInput() {
    return cy.get(SEL.searchInput);
  }

  getServiceTabs() {
    return cy.get(SEL.serviceTabs);
  }

  getServiceItems() {
    return cy.get(SEL.serviceItems);
  }

  getEquipmentTabs() {
    return cy.get(SEL.equipmentTabs);
  }

  getEquipmentItems() {
    return cy.get(SEL.equipmentItems);
  }

  getEquipmentItemId(index: number) {
    return this.getEquipmentItems().eq(index).invoke('attr', 'data-testid');
  }

  getConsultationForm() {
    return cy.get(SEL.consultationForm);
  }

  getConsultationNameError() {
    return cy.get(SEL.consultationNameError);
  }

  getConsultationPhoneError() {
    return cy.get(SEL.consultationPhoneError);
  }

  getConsultationNameInput() {
    return cy.get(SEL.consultationName);
  }

  getConsultationPhoneInput() {
    return cy.get(SEL.consultationPhone);
  }

  clickConsultationSubmit(): void {
    cy.get(SEL.consultationSubmit).click();
  }

  selectServiceTab(id: string): void {
    cy.get(`[data-testid="services__${id}"]`).click();
  }

  selectEquipmentTab(id: string): void {
    cy.get(`[data-testid="specialEquipment__${id}"]`).click();
  }

  search(text: string): void {
    this.getSearchInput().clear().type(`${text}{enter}`);
  }

  openMap(): void {
    cy.get(SEL.mapButton).click();
  }

  closeTelegramBanner(): void {
    cy.get(SEL.telegramBannerClose).click();
  }

  submitConsultation(name: string, phone: string): void {
    fillInput(SEL.consultationName, name);
    fillInput(SEL.consultationPhone, phone);
    cy.get(SEL.consultationSubmit).click();
  }
  fillConsultationName(name: string): void {
    fillInput(SEL.consultationName, name);
  }

  fillConsultationPhone(phone: string): void {
    fillInput(SEL.consultationPhone, phone);
  }
}

export default new HomePage();