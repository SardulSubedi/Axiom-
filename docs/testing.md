# Axiom Testing

`main` tracks the production source. Use `testing` for changes being tried on the phone and in the browser. Merge validated changes into `main` when ready to release.

Set `AXIOM_VARIANT=testing` to select the testing build. PowerShell uses `$env:AXIOM_VARIANT = 'testing'`. The testing build has the display name **Axiom Testing**, the ID `com.axiom.math.testing` on Android and iOS, and the deep link scheme `axiom-testing`. Android gives it its own local progress and settings alongside Axiom.

For a web preview, run `npm run web -- --port 8084` with the variable set. Browser storage is isolated by origin. Keep using a dedicated port for testing.

For an Android APK that runs without Metro, use a clean checkout of `testing` with dependencies installed and the Android SDK and JDK configured. Set the variant, run `npx expo prebuild --platform android --no-install`, then run `./gradlew :app:assembleRelease` from the generated `android` directory (`./gradlew.bat` on Windows). The APK is under `android/app/build/outputs/apk/release/`. Use a separate checkout if you also build production, since Expo writes the variant into the generated native project.
