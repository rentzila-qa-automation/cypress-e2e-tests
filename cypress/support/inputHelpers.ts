// Заборонені символи з тест-кейсу C231: " ` < > { } ; ^
export const RESTRICTED_SYMBOLS: string[] = ['<', '>', '{', '}', ';', '^'];

/**
 * Ручний ввід. parseSpecialCharSequences: false потрібен, бо cy.type() сприймає "{" як початок
 * спеціальної послідовності ({enter}, {esc}...) і падає на символі "{" із RESTRICTED_SYMBOLS.
 */
export function typeInto(selector: string, value: string): void {
  cy.get(selector).should('be.visible').clear();
  if (value !== '') {
    cy.get(selector).type(value, { parseSpecialCharSequences: false });
  }
}

/**
 * Імітація вставки (copy-paste): значення виставляється нативним setter-ом і відправляється
 * подія "input", щоб React-обробник onChange відфільтрував заборонені символи так само, як при вставці.
 */
export function pasteInto(selector: string, value: string): void {
  cy.get(selector).should('be.visible').clear();
  cy.get(selector).then(($el) => {
    const el = $el[0] as HTMLInputElement | HTMLTextAreaElement;
    // елемент живе в iframe застосунку, тому беремо прототипи з його window, а не зі спеки
    const win = el.ownerDocument.defaultView as Window & typeof globalThis;
    const proto = el.tagName === 'TEXTAREA' ? win.HTMLTextAreaElement.prototype : win.HTMLInputElement.prototype;
    const setValue = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
    el.focus();
    // Програмний запис у value ігнорує HTML maxlength, тому повторюємо поведінку браузера при вставці
    const nextValue = el.maxLength > 0 ? value.slice(0, el.maxLength) : value;
    setValue?.call(el, nextValue);
    el.dispatchEvent(new win.Event('input', { bubbles: true }));
  });
}