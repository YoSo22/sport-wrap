# Установка вручную и сборка

Все команды выполняйте из корня проекта. Для работы через чат достаточно [короткой инструкции](../README.md).

## Установка вручную

Скопируйте каталог [skills/sport-wrap](../skills/sport-wrap) в каталог навыков Codex. Если задана переменная CODEX_HOME, используйте её подкаталог skills. При наличии предыдущей версии сначала сохраните свои изменения.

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

## Источники и макеты

Codex читает доступные страницы через браузер с разрешения пользователя или обрабатывает файлы. Спортивный MCP не требуется. Скрипты не авторизуются в сервисах. Для расчёта нужен [сверенный список тренировок](../skills/sport-wrap/references/data.md), для сборки — [описание выпуска](../skills/sport-wrap/references/build.md).

[Подбор сюжетов по видам спорта](../skills/sport-wrap/references/sports.md) · [Стили и размеры](../skills/sport-wrap/references/design.md) · [Пример с маршрутами](../examples/routes.json)

## Запуск без аккаунта

Для автономного HTML нужен Python 3.10 или новее. Используйте новую папку назначения для каждого запуска.

~~~sh
python skills/sport-wrap/scripts/build.py examples/demo.json output/demo
~~~

Откройте output/demo/editor.html. Выберите карточку, измените подпись и сохраните PNG или JSON.

![Веб-редактор с постером про йогу](images/editor.png)

Для полного экспорта установите FFmpeg с libx264 и добавьте его в PATH. Установите зависимости в виртуальном окружении.

~~~sh
python -m pip install -r requirements.txt
python -m playwright install chromium
python skills/sport-wrap/scripts/build.py examples/demo.json output/movie --export video --dry
~~~

Результат включает preview.png, posters.zip, editor.html, silent.mp4 и wrap.mp4. Базовый формат 1080 × 1920, 30 кадров/с. Восемь демонстрационных карточек занимают 14,13 секунды. Для одних постеров используйте --export png без --dry. [Пример входных данных](../examples/demo.json).

## Проверка

~~~sh
python tests/check.py
python tests/gallery.py
~~~

Первая команда проверяет расчёты и даты. Вторая открывает локальный редактор в Chromium и обновляет скриншоты пяти стилей.

## Приватность и материалы

Храните реальные данные вне репозитория. HTML и JSON содержат данные выпуска. Перед публикацией проверьте подписи и контуры. Не коммитьте выгрузки, ссылки на архивы и профили браузера.

Шрифты [Onest](../skills/sport-wrap/assets/onest-OFL.txt) и [Unbounded](../skills/sport-wrap/assets/unbounded-OFL.txt) распространяются по SIL OFL 1.1. Звуковые эффекты подготовлены с помощью Sound и сведены для коротких переходов.
