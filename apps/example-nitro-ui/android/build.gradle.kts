plugins {
  id("com.android.application") version "8.13.2" apply false
  id("com.android.library") version "8.13.2" apply false
  id("org.jetbrains.kotlin.android") version "2.2.0" apply false
}

// io.github.doko-demo-doa:podofo-android:0.1.3 requires compileSdk >= 37,
// while nitro-ui-runtime defaults to compileSdk = 36.
subprojects {
  plugins.withId("com.android.library") {
    extensions.configure<com.android.build.api.variant.LibraryAndroidComponentsExtension> {
      finalizeDsl { ext ->
        ext.compileSdk = 37
      }
    }
  }
}
