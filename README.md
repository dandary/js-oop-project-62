# Валидатор данных

[![Actions Status](https://github.com/dandary/js-oop-project-62/actions/workflows/hexlet-check.yml/badge.svg)](https://github.com/dandary/js-oop-project-62/actions)
[![CI](https://github.com/dandary/js-oop-project-62/actions/workflows/ci.yml/badge.svg)](https://github.com/dandary/js-oop-project-62/actions/workflows/ci.yml)

Библиотека для проверки данных в стиле [yup](https://github.com/jquense/yup): схема описывается цепочкой правил, а `isValid()` отвечает, подходит ли значение. Поддерживаются строки, числа, массивы, объекты с вложенными схемами и пользовательские проверки.

## Пример

```js
import Validator from '@hexlet/code';

const v = new Validator();

const user = v.object().shape({
  name: v.string().required().minLength(2),
  age: v.number().positive().range(18, 120),
  tags: v.array().sizeof(2),
});

user.isValid({ name: 'Ann', age: 30 });             // true
user.isValid({ name: 'Ann', age: 12 });             // false: возраст вне диапазона
user.isValid({ name: '', age: 30 });                // false: имя обязательно
user.isValid({ name: 'Ann', tags: ['qa'] });        // false: нужно ровно 2 тега

v.addValidator('string', 'startWith', (value, start) => value.startsWith(start));
v.string().test('startWith', 'H').isValid('Hexlet'); // true
```

## Правила

| Схема | Методы |
|---|---|
| `string()` | `required()` (непустая строка), `minLength(n)`, `contains(substr)` |
| `number()` | `required()`, `positive()`, `range(min, max)` (границы включаются) |
| `array()` | `required()`, `sizeof(n)` |
| `object()` | `required()`, `shape({ key: schema })`, вложенные `shape` |
| любая | `test(name, ...args)` — проверка, зарегистрированная через `addValidator(type, name, fn)` |

Пока схема не помечена `required()`, значения `undefined` и `null` проходят проверку. Сначала проверяется тип, затем остальные правила, поэтому пользовательская функция всегда получает значение нужного типа.

## Устройство

Базовый класс `Schema` хранит список правил-предикатов и проверяет значение по всем сразу. Классы `StringSchema`, `NumberSchema`, `ArraySchema` и `ObjectSchema` наследуют его и добавляют проверку типа и свои методы. `Validator` создаёт схемы и хранит пользовательские проверки отдельно для каждого типа.

## Тесты

```bash
make install
make lint            # ESLint, airbnb-base
make test-coverage   # Jest, покрытие 100%
```

53 теста: граничные значения для каждого типа (`NaN`, `±Infinity`, `Object.create(null)`, разреженные массивы, `BigInt`), вложенные схемы, независимость схем друг от друга и пользовательские проверки. CI запускает линтер и тесты на Node.js 20 и 22.

---

Учебный проект [Хекслета](https://ru.hexlet.io), автор — Алевтина Тимеева ([@dandary](https://github.com/dandary)).
