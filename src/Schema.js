/**
 * Базовая схема. Подклассы задают проверку типа (getTypePredicate)
 * и при необходимости своё понятие «обязательного» значения (getRequiredPredicate).
 * Значения undefined и null считаются отсутствующими и проходят все проверки,
 * пока схема не помечена как required().
 */
class Schema {
  constructor(moreValidationFuncs = {}) {
    this.predicates = [];
    this.obligatory = false;
    this.moreValidationFuncs = { ...moreValidationFuncs };
  }

  isValid(value) {
    const totalPredicate = this.buildTotalPredicate();
    return totalPredicate(value);
  }

  required() {
    this.obligatory = true;
    return this;
  }

  test(funcName, ...args) {
    if (!Object.hasOwn(this.moreValidationFuncs, funcName)) {
      // Опечатка в имени не должна молча отключать проверку.
      throw new Error(`Unknown validator "${funcName}". Register it with addValidator() first.`);
    }
    const fn = this.moreValidationFuncs[funcName].bind(this);
    this.predicates.push(
      (v) => v === undefined || v === null || fn(v, ...args),
    );
    return this;
  }

  buildTotalPredicate() {
    return (value) => this.getAllPredicates().every((predFn) => predFn(value));
  }

  getAllPredicates() {
    const prerequisites = [this.constructor.getTypePredicate()];
    if (this.obligatory) {
      prerequisites.push(this.constructor.getRequiredPredicate());
    }
    return prerequisites.concat(this.predicates);
  }

  static getTypePredicate() {
    return () => true;
  }

  static getRequiredPredicate() {
    return (v) => v !== undefined && v !== null;
  }
}

export default Schema;
