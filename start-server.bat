@echo off
echo ========================================
echo   Node Eye - 启动服务器
echo ========================================
echo.
echo 启动带订阅功能的服务器...
echo.
echo 访问地址：http://localhost:8000
echo 订阅 API：http://localhost:8000/api/subscribe
echo 订阅数据：data/subscribers.csv
echo.
echo 按 Ctrl+C 停止服务器
echo.
echo ========================================
echo.

python server.py

pause
