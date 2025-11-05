####replace 192.168.254.200 with your ip address
search for 192.168.254.200 in the code and replace it with your ip address

##admin
npm start

##backend
php artisan migrate
php artisan db:seed

php artisan serve --host=0.0.0.0 --port=8000

##mobile

npx expo start -c


***build APK
***cd to android folder then run this command
.\gradlew assembleRelease

& "C:\Users\(name of pc)\AppData\Local\Android\Sdk\platform-tools\adb.exe" uninstall com.kekz08.Swift2
& "C:\Users\(name of pc)\AppData\Local\Android\Sdk\platform-tools\adb.exe" install -r "app\build\outputs\apk\release\app-release.apk"