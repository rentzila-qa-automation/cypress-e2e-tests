import BasePage from './BasePage';
import { fillInput } from './fillInput';

const SEL = {
  fieldWrapper: '[data-testid="customInputWrapper"]',
  fieldInput: '[data-testid="custom-input"]',
  fieldStar: '[data-testid="customInputStar"]',
  personTypeWrapper: '[class*="OwnerProfileLegalType_type__"]',
  selectTitleStar: '[class*="OwnerProfileLegalType_title"] span',
  customSelect: '[data-testid="div_CustomSelect"]',
  selectOption: '[data-testid="item-customSelect"]',
  saveButton: '[data-testid="nextButton"]',
  fieldError: '[data-testid="descriptionError"]',
  fieldInputError: '[data-testid="custom-input"][class*="CustomInput_inputError"]',
  phoneInput: '[data-testid="input_OwnerProfileNumber"]',
  phoneError: '[data-testid="phoneError_OwnerProfileNumber"]',
  phoneInputError: '[data-testid="input_OwnerProfileNumber"][class*="OwnerProfileNumber_error"]',
  notificationPopup: '[data-testid="NotificationLikePopup"]',
  selectValue: '[class*="CustomSelect_value"]',
  viberInput: 'input[class*="OwnerProfileAdditionalInfo_input"]',
  cityOption: '[data-testid="li_CityDropdown"]',
};

class ProfilePage extends BasePage {
  protected readonly path = '/owner-cabinet/';

  getFieldInput(title: string) {
    return cy.contains(SEL.fieldWrapper, title).find(SEL.fieldInput);
  }

  fillField(title: string, value: string) {
    this.getFieldInput(title).should('be.visible').clear().type(value);
  }

  clearField(title: string) {
    this.getFieldInput(title).should('be.visible').clear();
  }

  getFieldStar(title: string) {
    return cy.contains(SEL.fieldWrapper, title).find(SEL.fieldStar);
  }

  getFieldError(title: string) {
    return cy.contains(SEL.fieldWrapper, title).find(SEL.fieldError);
  }

  getFieldInError(title: string) {
    return cy.contains(SEL.fieldWrapper, title).find(SEL.fieldInputError);
  }

  fillPhone(value: string) {
    fillInput(SEL.phoneInput, value);
  }

  fillViber(value: string) {
    fillInput(SEL.viberInput, value);
  }

  selectCity(title: string, city: string) {
    this.fillField(title, city);
    cy.contains(SEL.cityOption, new RegExp(`^${city}$`)).click();
  }

  getPhoneError() {
    return cy.get(SEL.phoneError);
  }

  getPhoneInError() {
    return cy.get(SEL.phoneInputError);
  }

  getNotificationPopup() {
    return cy.get(SEL.notificationPopup);
  }

  getViberInput() {
    return cy.get(SEL.viberInput);
  }

  clickSave() {
    cy.get(SEL.saveButton).click();
  }

  getSelect(title: string) {
    return cy.contains(SEL.personTypeWrapper, title).find(SEL.customSelect);
  }

  getSelectStar(title: string) {
    return cy.contains(SEL.personTypeWrapper, title).find(SEL.selectTitleStar);
  }

  getSelectValue(title: string) {
    return cy.contains(SEL.personTypeWrapper, title).find(SEL.selectValue);
  }

  selectOption(title: string, option: string) {
    this.getSelect(title).click();
    cy.contains(SEL.selectOption, option).click();
  }

  reloadAndWaitForProfile() {
    cy.intercept('GET', '**/api/auth/users/me/').as('getProfile');
    cy.reload();
    cy.wait('@getProfile');
  }
}

export default new ProfilePage();
