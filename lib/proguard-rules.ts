export const PROGUARD_RULES = `
# ============================================================
# ArtLand ProGuard/R8 Configuration
# ============================================================

# ---- General Settings ----
-optimizationpasses 5
-dontusemixedcaseclassnames
-verbose
-allowaccessmodification
-repackageclasses ''

# ---- Keep React Native Core ----
-keep class com.facebook.react.** { *; }
-keep class com.facebook.hermes.** { *; }
-keep class com.facebook.jni.** { *; }
-keep class com.facebook.soloader.** { *; }

-dontwarn com.facebook.react.**
-dontwarn com.facebook.hermes.**

-keepclassmembers class * {
    @com.facebook.react.uimanager.annotations.ReactProp <methods>;
}

-keepclassmembers class * {
    @com.facebook.react.uimanager.annotations.ReactPropGroup <methods>;
}

-keepclassmembers class *  {
    @com.facebook.react.bridge.ReactMethod <methods>;
}

-keep class * extends com.facebook.react.bridge.JavaScriptModule { *; }
-keep class * extends com.facebook.react.bridge.NativeModule { *; }
-keep class * extends com.facebook.react.uimanager.ViewManager { *; }
-keep class * extends com.facebook.react.bridge.ReactContextBaseJavaModule { *; }

# ---- Keep Expo Core ----
-keep class expo.modules.** { *; }
-keep class host.exp.exponent.** { *; }
-keep class versioned.host.exp.exponent.** { *; }
-keep class abi**.expo.modules.** { *; }

-dontwarn expo.modules.**
-dontwarn host.exp.exponent.**

-keep class * extends expo.modules.core.ExportedModule { *; }
-keep class * extends expo.modules.core.ViewManager { *; }
-keep class * extends expo.modules.kotlin.modules.Module { *; }

# ---- Keep ArtLand App Classes ----
-keep class com.artland.app.** { *; }
-keep class com.artland.app.BuildConfig { *; }
-keep class com.artland.app.MainActivity { *; }
-keep class com.artland.app.MainApplication { *; }

# ---- Keep Google Mobile Ads ----
-keep class com.google.android.gms.ads.** { *; }
-dontwarn com.google.android.gms.ads.**

# ---- Keep Google Play Integrity ----
-keep class com.google.android.play.core.integrity.** { *; }
-dontwarn com.google.android.play.core.integrity.**

# ---- Keep RevenueCat ----
-keep class com.revenuecat.purchases.** { *; }
-dontwarn com.revenuecat.purchases.**

# ---- Keep OkHttp (used by many RN libs) ----
-keep class okhttp3.** { *; }
-keep interface okhttp3.** { *; }
-dontwarn okhttp3.**
-dontwarn okio.**

# ---- Keep Gson / Serialization ----
-keep class com.google.gson.** { *; }
-keepclassmembers class * {
    @com.google.gson.annotations.SerializedName <fields>;
}

# ---- Keep JavaScript Interface ----
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# ---- Keep Annotations ----
-keepattributes *Annotation*
-keepattributes Signature
-keepattributes Exceptions
-keepattributes InnerClasses
-keepattributes SourceFile,LineNumberTable

# ---- Keep Enums ----
-keepclassmembers enum * {
    public static **[] values();
    public static ** valueOf(java.lang.String);
}

# ---- Keep Parcelables ----
-keepclassmembers class * implements android.os.Parcelable {
    public static final android.os.Parcelable$Creator CREATOR;
}

# ---- Keep Serializable ----
-keepclassmembers class * implements java.io.Serializable {
    static final long serialVersionUID;
    private static final java.io.ObjectStreamField[] serialPersistentFields;
    private void writeObject(java.io.ObjectOutputStream);
    private void readObject(java.io.ObjectInputStream);
    java.lang.Object writeReplace();
    java.lang.Object readResolve();
}

# ---- Remove Logging in Release ----
-assumenosideeffects class android.util.Log {
    public static int v(...);
    public static int d(...);
    public static int i(...);
}

# ---- Obfuscation Dictionary (optional, improves obfuscation) ----
# -obfuscationdictionary proguard-dict.txt
# -classobfuscationdictionary proguard-dict.txt
# -packageobfuscationdictionary proguard-dict.txt
`;

export const PROGUARD_RULES_DEBUG = `
# ============================================================
# ArtLand Debug ProGuard Configuration (No Obfuscation)
# ============================================================
-dontobfuscate
-dontoptimize
-dontshrink
-keepattributes *
-keep class ** { *; }
`;

export function getProguardRules(isProduction: boolean): string {
  return isProduction ? PROGUARD_RULES : PROGUARD_RULES_DEBUG;
}
