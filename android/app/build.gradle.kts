import java.util.Properties

plugins { id("com.android.application") }

val site = "new-lions.apkavin483.workers.dev"
// The upload key stays outside git, in data/play/keys.
val keyFile = rootProject.file("../data/play/keys/upload.properties")
val keys = Properties().apply { if (keyFile.exists()) keyFile.inputStream().use { load(it) } }

android {
    namespace = "com.newlions.cricket"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.newlions.cricket"
        minSdk = 24
        targetSdk = 36
        // Raise versionCode by one for every upload to Google Play.
        versionCode = 1
        versionName = "1.0.0"
        manifestPlaceholders["site"] = site
        resValue("string", "site_url", "https://$site/")
        resValue(
            "string",
            "asset_statements",
            """[{\"relation\":[\"delegate_permission/common.handle_all_urls\"],\"target\":{\"namespace\":\"web\",\"site\":\"https://$site\"}}]""",
        )
    }
    if (keyFile.exists()) {
        signingConfigs.create("upload") {
            storeFile = keyFile.resolveSibling("upload.jks")
            storePassword = keys.getProperty("password")
            keyAlias = "upload"
            keyPassword = keys.getProperty("password")
        }
    }
    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"))
            signingConfig = signingConfigs.findByName("upload")
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

dependencies { implementation("com.google.androidbrowserhelper:androidbrowserhelper:2.7.2") }
