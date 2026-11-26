@echo off
chcp 65001 >nul
title ساخت فایل نصبی اندروید (APK) - همراه مالی من
echo ============================================================
echo   ساخت فایل نصبی اندروید (.apk) برای اپلیکیشن همراه مالی من
echo ============================================================
cd /d "%~dp0"

echo [1/3] بروزرسانی فایل های وب در پروژه اندروید...
copy /Y "index.html" "www\" >nul
copy /Y "styles.css" "www\" >nul
copy /Y "app.js" "www\" >nul
call npx.cmd cap sync android

echo.
echo [2/3] بررسی نصب بودن Java JDK و Android SDK روی سیستم...
where java >nul 2>nul
if %errorlevel% neq 0 (
    echo.
    echo [توجه] Java JDK و Android SDK روی ویندوز شما نصب نیستند.
    echo پروژه نیتیو اندروید به طور کامل در پوشه زیر ساخته و آماده شده است:
    echo %~dp0android
    echo.
    echo برای دریافت فایل .apk یکی از 3 روش زیر را انجام دهید:
    echo   1. پوشه android را در Android Studio باز کنید و از منوی Build گزینه Build APK را بزنید.
    echo   2. یا فایل "همراه-مالی-من-تک-فایل.html" را مستقیما به گوشی بفرستید و باز کنید.
    echo   3. یا پوشه finance-app را در GitHub آپلود کنید تا به صورت خودکار فایل APK را بسازد.
    echo.
    pause
    exit /b
)

echo [3/3] در حال کامپایل و ساخت فایل APK با Gradle...
cd android
call gradlew.bat assembleDebug
if %errorlevel% equ 0 (
    echo.
    echo ============================================================
    echo   فایل APK با موفقیت ساخته شد!
    echo   مسیر فایل:
    echo   %~dp0android\app\build\outputs\apk\debug\app-debug.apk
    echo ============================================================
    explorer "%~dp0android\app\build\outputs\apk\debug"
) else (
    echo در حال باز کردن پروژه در Android Studio...
    cd ..
    call npx.cmd cap open android
)
pause
