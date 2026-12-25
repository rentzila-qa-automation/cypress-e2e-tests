import profilePage from '../../pages/ProfilePage';
import { fieldLimits, invalidValues, profileText, profileErrors, profileMessages } from '../../fixtures/profile.json';
import { faker } from '@faker-js/faker';
import { generateValidPhone } from '../../utils/ConsultationData';
import { generateTaxNumber, generateLegalEntityCode } from '../../utils/ProfileData';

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

      profilePage.reloadAndWaitForProfile();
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

  it(
    "C342: Verify that the 'Виберіть тип особи', 'РНОКПП (ІПН)', 'Тип юридичної особи' fields work correctly " +
      "and that 'ЄДРПОУ для юридичних осіб' field accept only digits",
    () => {
      const fopTaxNumber = generateTaxNumber();
      const privatePersonTaxNumber = generateTaxNumber();
      const legalEntityCode = generateLegalEntityCode();

      profilePage.selectOption(profileText.personType, profileText.fop);
      profilePage.getFieldInput(profileText.fopTaxNumber).should('be.visible');
      profilePage.fillField(profileText.fopTaxNumber, fopTaxNumber);
      profilePage.clickSave();
      profilePage.getNotificationPopup().should('be.visible').and('contain.text', profileMessages.profileUpdated);
      profilePage.reloadAndWaitForProfile();
      profilePage.getFieldInput(profileText.fopTaxNumber).should('have.value', fopTaxNumber);

      profilePage.selectOption(profileText.personType, profileText.privatePerson);
      profilePage.getFieldInput(profileText.taxNumber).should('be.visible');
      profilePage.fillField(profileText.taxNumber, privatePersonTaxNumber);
      profilePage.clickSave();
      profilePage.getNotificationPopup().should('be.visible').and('contain.text', profileMessages.profileUpdated);
      profilePage.reloadAndWaitForProfile();
      profilePage.getFieldInput(profileText.taxNumber).should('have.value', privatePersonTaxNumber);

      profilePage.selectOption(profileText.personType, profileText.legalEntity);
      checkLegalEntityFieldsShown();
      profileText.legalEntityTypes.forEach((type) => {
        profilePage.selectOption(profileText.legalEntityType, type);
        profilePage.getSelectValue(profileText.legalEntityType).should('have.text', type);
      });
      invalidValues.nonDigits.forEach((value) => {
        profilePage.fillField(profileText.legalEntityCode, value);
        profilePage.getFieldInput(profileText.legalEntityCode).should('have.value', '');
      });
      profilePage.fillField(profileText.legalEntityCode, legalEntityCode);
      profilePage.getFieldInput(profileText.legalEntityCode).should('have.value', legalEntityCode);
    },
  );

  it(
    'C341: Verify that user is able to fill all input fields on the page and the changes saved ' +
      "and success message is displayed after user click 'Зберегти' button",
    () => {
      const surname = faker.person.lastName();
      const name = faker.person.firstName();
      const middleName = faker.person.middleName();
      const taxNumber = generateTaxNumber();
      const telegram = faker.string.alpha(10);
      const viber = generateValidPhone();
      const city = faker.helpers.arrayElement(profileText.cities);
      const legalEntityType = faker.helpers.arrayElement(profileText.legalEntityTypes);
      const legalEntityCode = generateLegalEntityCode();
      const legalEntityName = faker.company.name();

      const checkCommonFieldsSaved = () => {
        profilePage
          .getViberInput()
          .invoke('val')
          .invoke('replace', /[^\d+]/g, '')
          .should('eq', viber);
        profilePage.getFieldInput(profileText.surname).should('have.value', surname);
        profilePage.getFieldInput(profileText.name).should('have.value', name);
        profilePage.getFieldInput(profileText.middleName).should('have.value', middleName);
        profilePage.getFieldInput(profileText.telegram).should('have.value', telegram);
        profilePage.getFieldInput(profileText.city).should('have.value', city);
      };

      profilePage.selectOption(profileText.personType, profileText.privatePerson);
      profilePage.fillField(profileText.surname, surname);
      profilePage.fillField(profileText.name, name);
      profilePage.fillField(profileText.middleName, middleName);
      profilePage.fillField(profileText.telegram, telegram);
      profilePage.fillField(profileText.taxNumber, taxNumber);
      profilePage.fillViber(viber);
      profilePage.selectCity(profileText.city, city);
      profilePage.clickSave();
      profilePage.getNotificationPopup().should('be.visible').and('contain.text', profileMessages.profileUpdated);
      profilePage.reloadAndWaitForProfile();

      profilePage.getSelectValue(profileText.personType).should('have.text', profileText.privatePerson);
      checkCommonFieldsSaved();
      profilePage.getFieldInput(profileText.taxNumber).should('have.value', taxNumber);

      profilePage.selectOption(profileText.personType, profileText.fop);
      profilePage.clickSave();
      profilePage.getNotificationPopup().should('be.visible').and('contain.text', profileMessages.profileUpdated);
      profilePage.reloadAndWaitForProfile();
      profilePage.getSelectValue(profileText.personType).should('have.text', profileText.fop);
      checkCommonFieldsSaved();
      profilePage.getFieldInput(profileText.fopTaxNumber).should('have.value', taxNumber);

      profilePage.selectOption(profileText.personType, profileText.legalEntity);
      profilePage.selectOption(profileText.legalEntityType, legalEntityType);
      profilePage.fillField(profileText.legalEntityCode, legalEntityCode);
      profilePage.fillField(profileText.legalEntityName, legalEntityName);
      profilePage.clickSave();
      profilePage.getNotificationPopup().should('be.visible').and('contain.text', profileMessages.profileUpdated);
      profilePage.reloadAndWaitForProfile();
      profilePage.getSelectValue(profileText.personType).should('have.text', profileText.legalEntity);
      checkCommonFieldsSaved();
      profilePage.getSelectValue(profileText.legalEntityType).should('have.text', legalEntityType);
      profilePage.getFieldInput(profileText.legalEntityCode).should('have.value', legalEntityCode);
      profilePage.getFieldInput(profileText.legalEntityName).should('have.value', legalEntityName);
    },
  );
});
