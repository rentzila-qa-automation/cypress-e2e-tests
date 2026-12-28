import profilePage from '../../pages/ProfilePage';
import { generateFileName } from '../../utils/ProfileData';
import { photoSizes, profileErrors } from '../../fixtures/profile.json';

describe('Profile: Photo', () => {
  beforeEach(() => {
    cy.loginAs('user');
    profilePage.open();
  });

  it('C380: Verify that the user is able to change the profile photo', () => {
    const photos = [
      { file: 'cypress/fixtures/avatar.jpg', ext: 'jpg' },
      { file: 'cypress/fixtures/avatar.jpg', ext: 'jpeg' },
      { file: 'cypress/fixtures/avatar.png', ext: 'png' },
    ];

    photos.forEach((photo) => {
      const fileName = generateFileName(photo.ext);
      profilePage.uploadPhoto(photo.file, fileName, photoSizes.belowLimit);
      profilePage.getPhoto().invoke('attr', 'src').should('include', fileName);
      profilePage.reloadAndWaitForProfile();
      profilePage.getPhoto().invoke('attr', 'src').should('include', fileName);
    });
  });

  it('C377: Verify that the user unable to change the profile photo to one of the image with unavailable extensions', () => {
    const invalidFiles = [
      { ext: 'pdf', close: () => profilePage.clickPopupOk() },
      { ext: 'txt', close: () => profilePage.clickPopupClose() },
      { ext: 'doc', close: () => profilePage.clickOutsidePopup() },
    ];

    invalidFiles.forEach((file) => {
      const fileName = generateFileName(file.ext);
      profilePage.uploadPhoto('cypress/fixtures/avatar.jpg', fileName, photoSizes.belowLimit);
      profilePage.getPhotoErrorPopup().should('have.text', profileErrors.photoInvalidFormat);
      file.close();
      profilePage.getPhotoErrorPopup().should('not.exist');
    });
  });

  it('C379: Verify that the user unable to change the profile photo to one of the image '
    + 'with unavailable size of the image [>5MB]', () => {
    const fileName = generateFileName('jpg');
    profilePage.uploadPhoto('cypress/fixtures/avatar.jpg', fileName, photoSizes.aboveLimit);
    profilePage.getPhotoErrorPopup().should('have.text', profileErrors.photoTooLarge);
    profilePage.clickPopupOk();
    profilePage.getPhotoErrorPopup().should('not.exist');

    const validFileName = generateFileName('jpg');
    profilePage.uploadPhoto('cypress/fixtures/avatar.jpg', validFileName, photoSizes.belowLimit);
    profilePage.getPhoto().invoke('attr', 'src').should('include', validFileName);

    profilePage.uploadPhoto('cypress/fixtures/avatar.jpg', fileName, photoSizes.aboveLimit);
    profilePage.getPhotoErrorPopup().should('have.text', profileErrors.photoTooLarge);
    profilePage.clickPopupClose();
    profilePage.getPhotoErrorPopup().should('not.exist');
    profilePage.getPhoto().invoke('attr', 'src').should('include', validFileName);
  });
});
