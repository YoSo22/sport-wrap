# Sport Wrap

Навык для Codex, который превращает тренировки из Garmin Connect и Strava в короткий визуальный рассказ. Выберите источник, покажите любимые постеры или поручите выбор стиля Codex. Получите вертикальные карточки, локальный веб-редактор и видео.

![Восемь карточек для пяти видов спорта](docs/images/series.jpg)

## От факта к графике

В примере нет пробежек и велопоездок. Волны сопровождают заплыв, диски штанги собираются вокруг веса, а профиль подъёма строится по высотам. Можно собрать три карточки по одной дисциплине или до девяти по нескольким. Для каждого вида спорта доступна отдельная статистика. [Как выбирать сюжеты](skills/sport-wrap/references/sports.md).

## Пять вариантов оформления

| Минимализм | Дорожки | Градиент | Печать | Прилив |
|:---:|:---:|:---:|:---:|:---:|
| ![Число](docs/images/solid.png) | ![Теннис](docs/images/track.png) | ![Йога](docs/images/aurora.png) | ![Плавание](docs/images/print.png) | ![Поход](docs/images/tide.png) |

Все примеры и контуры вымышлены. [Пример нескольких дисциплин](examples/demo.json) · [Пример с двумя маршрутами](examples/routes.json)

## Установка в Codex

Скопируйте каталог [skills/sport-wrap](skills/sport-wrap) в каталог навыков Codex. Если задана переменная CODEX_HOME, используйте её подкаталог skills. При наличии предыдущей версии сначала сохраните свои изменения.

Windows PowerShell из корня проекта

~~~powershell
$base = if ($env:CODEX_HOME) { $env:CODEX_HOME } else { Join-Path $HOME '.codex' }
$target = Join-Path $base 'skills/sport-wrap'
if (Test-Path $target) { throw 'Папка уже существует' }
New-Item -ItemType Directory -Force (Join-Path $base 'skills') | Out-Null
Copy-Item -Recurse ./skills/sport-wrap $target
~~~

macOS и Linux

~~~sh
base="${CODEX_HOME:-$HOME/.codex}/skills"
mkdir -p "$base"
test ! -e "$base/sport-wrap" && cp -R skills/sport-wrap "$base/"
~~~

Начните новый чат и напишите

> $sport-wrap Сделай мои спортивные итоги за год. Хочу выбрать оформление по примерам.

1. Укажите период и источник. Войдите в браузере самостоятельно или приложите экспорт. Пароли в чат отправлять не нужно.
2. Выберите стиль и цвета. Можно прислать скриншоты Pinterest или попросить Codex предложить варианты. [Запросы для поиска](skills/sport-wrap/references/design.md).
3. Проверьте интересные факты и тестовый постер. При расхождениях укажите приоритетный источник.
4. Получите до девяти карточек и ролик с индивидуальными движениями. Можно сохранить новую редакцию текста и собрать выпуск ещё раз.

Codex читает доступные страницы через браузер с разрешения пользователя или обрабатывает файлы. Спортивный MCP не требуется. Скрипты не авторизуются в сервисах. Для расчёта нужен [сверенный список тренировок](skills/sport-wrap/references/data.md), для сборки — [описание выпуска](skills/sport-wrap/references/build.md).

## Запуск без аккаунта

Для автономного HTML нужен Python 3.10 или новее. Используйте новую папку назначения для каждого запуска.

~~~sh
python skills/sport-wrap/scripts/build.py examples/demo.json output/demo
~~~

Откройте output/demo/editor.html. Выберите карточку, измените подпись и сохраните PNG или JSON.

![Веб-редактор с постером про йогу](docs/images/editor.png)

Для полного экспорта установите FFmpeg с libx264 и добавьте его в PATH. Установите зависимости в виртуальном окружении.

~~~sh
python -m pip install -r requirements.txt
python -m playwright install chromium
python skills/sport-wrap/scripts/build.py examples/demo.json output/movie --export video --dry
~~~

Результат включает preview.png, posters.zip, editor.html, silent.mp4 и wrap.mp4. Базовый формат 1080 × 1920, 30 кадров/с. Восемь демонстрационных карточек занимают 14,13 секунды. Для одних постеров используйте --export png без --dry. [Пример входных данных](examples/demo.json).

## Проверка

~~~sh
python tests/check.py
python tests/gallery.py
~~~

Первая команда проверяет расчёты и даты. Вторая открывает локальный редактор в Chromium и обновляет скриншоты пяти стилей.

## Приватность и материалы

Храните реальные данные вне репозитория. HTML и JSON содержат данные выпуска. Перед публикацией проверьте подписи и контуры. Не коммитьте выгрузки, ссылки на архивы и профили браузера.

Шрифты [Onest](skills/sport-wrap/assets/onest-OFL.txt) и [Unbounded](skills/sport-wrap/assets/unbounded-OFL.txt) распространяются по SIL OFL 1.1. Звуковые эффекты подготовлены с помощью Sound и сведены для коротких переходов. Для публикации кода выберите лицензию проекта отдельно.
