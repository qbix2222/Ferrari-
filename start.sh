#!/bin/bash

echo "🏎  Ferrari World — Запуск"
echo "================================"

# Запуск PHP сервера
echo "🐘 Запускаю PHP сервер на http://localhost:8080 ..."
php -S 0.0.0.0:8080 php_server/index.php &
PHP_PID=$!
echo "   PHP PID: $PHP_PID"

# Запуск Python бота (если настроен токен)
if grep -q "YOUR_BOT_TOKEN_HERE" bot/bot.py; then
    echo ""
    echo "⚠️  Telegram бот не настроен."
    echo "   Открой bot/bot.py и вставь BOT_TOKEN и ADMIN_CHAT_ID"
    echo "   Затем запусти бота вручную: cd bot && pip install -r requirements.txt && python bot.py"
else
    echo "🤖 Запускаю Telegram бота..."
    cd bot && python bot.py &
    BOT_PID=$!
    echo "   Bot PID: $BOT_PID"
    cd ..
fi

echo ""
echo "================================"
echo "✅ Сайт: http://localhost:8080"
echo "================================"
echo "Для остановки: kill $PHP_PID"
echo ""

wait
