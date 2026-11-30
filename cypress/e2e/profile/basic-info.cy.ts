import profilePage from '../../pages/ProfilePage';
import { fieldLimits, invalidValues, profileText, profileErrors } from '../../fixtures/profile.json';

const longString = 'A'.repeat(Math.max(...Object.values(fieldLimits)) + 1);
const longDigits = '3'.repeat(fieldLimits.taxNumber + 1);

describe('Profile: Basic Information', () => {
  const checkRequiredFieldsShown = (fields: string[]) => {
    fields.forEach((field) => {
      profilePage.getFieldInput(field).should('be.visible');
      profilePage.getFieldStar(field).should('have.text', '*');
    });
  };

  const checkLegalEntityFieldsShown = () => {
    profilePage.getSelect(profileText.legalEntityType).should('be.visible');
    profilePage.getSelectStar(profileText.legalEntityType).should('have.text', '*');
    checkRequiredFieldsShown([profileText.legalEntityCode, profileText.legalEntityName]);
  };

  beforeEach(() => {
    cy.loginAs('user');
    profilePage.open();
  });

  it("C357: Verify that user is unable to input more than 25 letters in Прізвище/Ім'я/По-батькові fields", () => {
    [profileText.surname, profileText.middleName, profileText.name].forEach((fieldName) => {
      profilePage.fillField(fieldName, longString);
      profilePage.getFieldInput(fieldName).should('have.value', longString.slice(0, fieldLimits.fullName));
    });
  });

  it("C358: Verify that user unable to input more than 30 symbols in 'Telegram' field", () => {
    profilePage.fillField(profileText.telegram, longString);
    profilePage.getFieldInput(profileText.telegram).should('have.value', longString.slice(0, fieldLimits.telegram));
  });

  it("C361: Verify that user unable to input more than 8 digits in 'ЄДРПОУ для юридичних осіб' field", () => {
    profilePage.selectOption(profileText.personType, profileText.legalEntity);
    profilePage.fillField(profileText.legalEntityCode, longDigits);
    profilePage
      .getFieldInput(profileText.legalEntityCode)
      .should('have.value', longDigits.slice(0, fieldLimits.legalEntityCode));
  });

  it("C362: Verify that user unable to input more than 10 digits in 'РНОКПП (ІПН)' field", () => {
    profilePage.selectOption(profileText.personType, profileText.privatePerson);
    profilePage.fillField(profileText.taxNumber, longDigits);
    profilePage.getFieldInput(profileText.taxNumber).should('have.value', longDigits.slice(0, fieldLimits.taxNumber));
  });

  it("C350: Verify that validation message 'Код ЄДРПОУ не може бути коротше 8 символів' appears when user input less than 8 digits", () => {
    profilePage.selectOption(profileText.personType, profileText.legalEntity);
    checkLegalEntityFieldsShown();

    profilePage.fillField(profileText.legalEntityCode, invalidValues.shortLegalEntityCode);
    profilePage.getFieldInput(profileText.legalEntityCode).should('have.value', invalidValues.shortLegalEntityCode);

    profilePage.clickSave();

    profilePage.getFieldInError(profileText.legalEntityCode).should('be.visible');
    profilePage.getFieldError(profileText.legalEntityCode).should('have.text', profileErrors.legalEntityCodeTooShort);
  });

  it("C351: Verify that validation message 'Код ІПН не може бути коротше 10 символів' appears when user input less than 10 digits", () => {
    [
      { personType: profileText.fop, field: profileText.fopTaxNumber },
      { personType: profileText.privatePerson, field: profileText.taxNumber },
    ].forEach(({ personType, field }) => {
      profilePage.selectOption(profileText.personType, personType);
      profilePage.fillField(field, invalidValues.shortTaxNumber);
      profilePage.clickSave();
      profilePage.getFieldInError(field).should('be.visible');
      profilePage.getFieldError(field).should('have.text', profileErrors.taxNumberTooShort);
    });
  });

  it("C352: Verify that validation messages appear when user inputs symbols in 'Прізвище', 'Ім'я', 'По-батькові' fields", () => {
    [
      { field: profileText.surname, error: profileErrors.surnameLettersOnly },
      { field: profileText.name, error: profileErrors.nameLettersOnly },
      { field: profileText.middleName, error: profileErrors.middleNameLettersOnly },
    ].forEach(({ field, error }) => {
      invalidValues.nonLetters.forEach((value) => {
        profilePage.fillField(field, value);
        profilePage.getFieldError(field).should('not.exist');
        profilePage.clickSave();
        profilePage.getFieldInError(field).should('be.visible');
        profilePage.getFieldError(field).should('have.text', error);
      });
    });
  });

  it("C355: Verify that validation message 'Некоректний номер телефону' appears when user inputs less than 9 digits after '+380' and non-existent operator code", () => {
    [invalidValues.shortPhone, invalidValues.unknownOperatorPhone].forEach((phone) => {
      profilePage.fillPhone(phone);
      profilePage.getPhoneInError().should('be.visible');
      profilePage.getPhoneError().should('have.text', profileErrors.invalidPhone);
    });
  });

  it("C349: Verify that validation message 'Це поле обов'язкове' appears when user clicks 'Зберегти' with empty mandatory fields", () => {
    const saveAndCheckRequired = (fields: string[]) => {
      profilePage.clickSave();
      fields.forEach((field) => {
        profilePage.getFieldInError(field).should('be.visible');
        profilePage.getFieldError(field).should('have.text', profileErrors.required);
      });
    };

    [profileText.surname, profileText.name].forEach((field) => profilePage.clearField(field));
    saveAndCheckRequired([profileText.surname, profileText.name]);

    profilePage.selectOption(profileText.personType, profileText.fop);
    checkRequiredFieldsShown([profileText.fopTaxNumber]);
    profilePage.clearField(profileText.fopTaxNumber);
    saveAndCheckRequired([profileText.fopTaxNumber]);

    profilePage.selectOption(profileText.personType, profileText.legalEntity);
    checkLegalEntityFieldsShown();
    [profileText.legalEntityCode, profileText.legalEntityName].forEach((field) => profilePage.clearField(field));
    saveAndCheckRequired([profileText.legalEntityCode, profileText.legalEntityName]);
  });

  it("C359: Verify that 'Некоректно введена назва населеного пункту' appears when user fills 'Населений пункт' with random input", () => {
    invalidValues.invalidCities.forEach((city) => {
      profilePage.fillField(profileText.city, city);
      profilePage.getFieldInput(profileText.city).should('have.value', city);
      profilePage.clickSave();
      profilePage.getFieldInError(profileText.city).should('be.visible');
      profilePage.getFieldError(profileText.city).should('have.text', profileErrors.invalidCity);

      cy.reload();
      profilePage.getFieldInput(profileText.surname).should('not.have.value', '');
      profilePage.getFieldInput(profileText.city).should('not.have.value', city);
    });
  });

  it("C525: Verify validation message when a user clicks 'Зберегти' without a confirmed phone number", () => {
    profilePage.clearField(profileText.surname);
    profilePage.fillPhone(invalidValues.unverifiedPhone);
    profilePage.clickSave();
    profilePage.getPhoneInError().should('be.visible');
    profilePage.getPhoneError().should('have.text', profileErrors.phoneNotVerified);
  });
});
