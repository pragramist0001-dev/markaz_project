import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  BackHandler,
  Easing,
  Image,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { WebView, type WebViewNavigation } from "react-native-webview";
import type {
  ShouldStartLoadRequest,
  WebViewHttpErrorEvent,
  WebViewOpenWindowEvent,
  WebViewProgressEvent,
} from "react-native-webview/lib/WebViewTypes";

SplashScreen.preventAutoHideAsync().catch(() => {});

const BASE_URL = (
  process.env.EXPO_PUBLIC_SITE_URL || "https://itparktermiz.duckdns.org"
).replace(/\/$/, "");

type TabKey = "home" | "courses" | "mentors" | "jobs" | "admin";

interface NavTab {
  key: TabKey;
  label: string;
  path: string;
  icon: keyof typeof Ionicons.glyphMap;
  activeIcon: keyof typeof Ionicons.glyphMap;
}

const TABS: NavTab[] = [
  {
    key: "home",
    label: "Asosiy",
    path: "/",
    icon: "home-outline",
    activeIcon: "home",
  },
  {
    key: "courses",
    label: "Kurslar",
    path: "/courses",
    icon: "book-outline",
    activeIcon: "book",
  },
  {
    key: "mentors",
    label: "Ustozlar",
    path: "/mentors",
    icon: "people-outline",
    activeIcon: "people",
  },
  {
    key: "jobs",
    label: "Study Jobs",
    path: "/jobs",
    icon: "briefcase-outline",
    activeIcon: "briefcase",
  },
  {
    key: "admin",
    label: "Admin",
    path: "/admin",
    icon: "shield-checkmark-outline",
    activeIcon: "shield-checkmark",
  },
];

function isInternalUrl(rawUrl: string): boolean {
  if (!rawUrl || rawUrl.startsWith("about:") || rawUrl.startsWith("blob:") || rawUrl.startsWith("data:")) {
    return true;
  }
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return false;
    }
    const baseHost = new URL(BASE_URL).hostname;
    return (
      parsed.hostname === baseHost ||
      parsed.hostname === "localhost" ||
      parsed.hostname === "127.0.0.1"
    );
  } catch {
    return false;
  }
}

function getTabForUrl(rawUrl: string): TabKey {
  try {
    const { pathname } = new URL(rawUrl);
    if (pathname.startsWith("/admin")) return "admin";
    if (pathname.startsWith("/jobs")) return "jobs";
    if (pathname.startsWith("/mentors")) return "mentors";
    if (pathname.startsWith("/courses")) return "courses";
  } catch {}
  return "home";
}

function openExternalUrlSafely(rawUrl: string): void {
  if (!rawUrl) return;
  const lower = rawUrl.toLowerCase();
  if (lower.startsWith("javascript:") || lower.startsWith("file:")) {
    return;
  }

  // Handle Android intent:// fallback URLs safely
  if (lower.startsWith("intent://")) {
    const fallbackMatch = rawUrl.match(/S\.browser_fallback_url=([^;]+)/);
    if (fallbackMatch && fallbackMatch[1]) {
      const decoded = decodeURIComponent(fallbackMatch[1]);
      Linking.openURL(decoded).catch(() => {});
    }
    return;
  }

  Linking.openURL(rawUrl).catch(() => {});
}

interface BrandedLoaderProps {
  visible: boolean;
}

function BrandedLoader({ visible }: BrandedLoaderProps) {
  const [rendered, setRendered] = useState(visible);
  const fadeAnim = useRef(new Animated.Value(visible ? 1 : 0)).current;
  const spinAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const barAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const spinLoop = Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 1300,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.06,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    const barLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(barAnim, {
          toValue: 1,
          duration: 1100,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(barAnim, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    );

    spinLoop.start();
    pulseLoop.start();
    barLoop.start();

    return () => {
      spinLoop.stop();
      pulseLoop.stop();
      barLoop.stop();
    };
  }, [spinAnim, pulseAnim, barAnim]);

  useEffect(() => {
    if (visible) {
      setRendered(true);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 320,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) setRendered(false);
      });
    }
  }, [visible, fadeAnim]);

  if (!rendered) return null;

  const spin = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  const barTranslate = barAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-130, 130],
  });

  return (
    <Animated.View
      pointerEvents={visible ? "auto" : "none"}
      style={[styles.loaderOverlay, { opacity: fadeAnim }]}
    >
      <View style={styles.loaderStage}>
        <Animated.View style={[styles.ringWrapper, { transform: [{ scale: pulseAnim }] }]}>
          <View style={styles.ringTrack} />
          <Animated.View
            style={[
              styles.ringSpinner,
              { transform: [{ rotate: spin }] },
            ]}
          />
          <View style={styles.logoCard}>
            <Image
              source={require("./assets/icon.png")}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>
        </Animated.View>

        <Text style={styles.loaderBrand}>IT CENTER SURXONDARYO</Text>
        <Text style={styles.loaderSubtext}>Yuklanmoqda...</Text>

        <View style={styles.loaderBarTrack}>
          <Animated.View
            style={[
              styles.loaderBarFill,
              { transform: [{ translateX: barTranslate }] },
            ]}
          />
        </View>
      </View>
    </Animated.View>
  );
}

function MobileAppShell() {
  const webViewRef = useRef<WebView<{}>>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>("home");
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(true);
  const [initialLoading, setInitialLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  // Fallback timeout so splash loader never hangs indefinitely on slow connections
  useEffect(() => {
    if (!initialLoading) return;
    const timer = setTimeout(() => {
      setInitialLoading(false);
    }, 8000);
    return () => clearTimeout(timer);
  }, [initialLoading]);

  const navigateToPath = useCallback(
    (tab: NavTab) => {
      setActiveTab(tab.key);
      const target = `${BASE_URL}${tab.path}`;
      if (hasError) {
        setHasError(false);
        setLoading(true);
        webViewRef.current?.reload();
        return;
      }
      setLoading(true);
      webViewRef.current?.injectJavaScript(
        `window.location.href = ${JSON.stringify(target)}; true;`
      );
    },
    [hasError]
  );

  useEffect(() => {
    if (Platform.OS !== "android") return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (canGoBack && webViewRef.current) {
        webViewRef.current.goBack();
        return true;
      }
      if (activeTab !== "home") {
        navigateToPath(TABS[0]);
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [canGoBack, activeTab, navigateToPath]);

  const handleNavChange = useCallback((nav: WebViewNavigation) => {
    setCanGoBack(nav.canGoBack);
    if (nav.url && isInternalUrl(nav.url)) {
      setActiveTab(getTabForUrl(nav.url));
    }
  }, []);

  const handleShouldStartLoad = useCallback((req: ShouldStartLoadRequest) => {
    if (req.isTopFrame === false) {
      return true;
    }
    const url = req.url;
    if (!url || url.toLowerCase().startsWith("javascript:")) {
      return false;
    }
    if (isInternalUrl(url)) {
      return true;
    }
    openExternalUrlSafely(url);
    return false;
  }, []);

  const handleRetry = useCallback(() => {
    setHasError(false);
    setLoading(true);
    setInitialLoading(true);
    webViewRef.current?.reload();
  }, []);

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <StatusBar style="light" />

      {/* Top thin loading progress bar for in-app navigation */}
      {!initialLoading && loading && progress > 0 && progress < 1 && (
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${Math.round(progress * 100)}%` }]} />
        </View>
      )}

      <View style={styles.webviewContainer}>
        <WebView<{}>
          ref={webViewRef}
          source={{ uri: `${BASE_URL}/` }}
          style={styles.webview}
          javaScriptEnabled
          domStorageEnabled
          sharedCookiesEnabled
          thirdPartyCookiesEnabled
          cacheEnabled
          pullToRefreshEnabled
          allowsBackForwardNavigationGestures
          allowsFullscreenVideo
          allowsInlineMediaPlayback
          mediaPlaybackRequiresUserAction={false}
          mixedContentMode="compatibility"
          setSupportMultipleWindows={false}
          originWhitelist={["https://*", "http://*", "about:*", "blob:*", "data:*"]}
          onLoadStart={() => {
            setLoading(true);
            setHasError(false);
          }}
          onLoadProgress={({ nativeEvent }: WebViewProgressEvent) =>
            setProgress(nativeEvent.progress)
          }
          onLoadEnd={() => {
            setLoading(false);
            setInitialLoading(false);
          }}
          onNavigationStateChange={handleNavChange}
          onShouldStartLoadWithRequest={handleShouldStartLoad}
          onOpenWindow={({ nativeEvent }: WebViewOpenWindowEvent) => {
            const targetUrl = nativeEvent?.targetUrl;
            if (!targetUrl) return;
            if (isInternalUrl(targetUrl)) {
              webViewRef.current?.injectJavaScript(
                `window.location.href = ${JSON.stringify(targetUrl)}; true;`
              );
            } else {
              openExternalUrlSafely(targetUrl);
            }
          }}
          onError={() => {
            setLoading(false);
            setInitialLoading(false);
            setHasError(true);
          }}
          onHttpError={({ nativeEvent }: WebViewHttpErrorEvent) => {
            if (nativeEvent.statusCode >= 500) {
              setLoading(false);
              setInitialLoading(false);
              setHasError(true);
            }
          }}
          onContentProcessDidTerminate={() => {
            webViewRef.current?.reload();
          }}
          onRenderProcessGone={() => {
            webViewRef.current?.reload();
          }}
        />

        {/* Branded Native Loader Overlay */}
        <BrandedLoader visible={initialLoading && !hasError} />

        {/* Offline / Error State */}
        {hasError && (
          <View style={styles.centerOverlay}>
            <View style={styles.errorIconWrap}>
              <Ionicons name="cloud-offline-outline" size={44} color="#10B981" />
            </View>
            <Text style={styles.errorTitle}>Server bilan ulanib boʼlmadi</Text>
            <Text style={styles.errorDesc}>
              Internet aloqangizni tekshiring va qayta urinib koʼring.
            </Text>
            <Pressable style={styles.retryBtn} onPress={handleRetry}>
              <Ionicons name="refresh" size={18} color="#04121E" />
              <Text style={styles.retryBtnText}>Qayta yuklash</Text>
            </Pressable>
          </View>
        )}
      </View>

      {/* Bottom native navigation bar */}
      <View style={styles.tabBar}>
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <Pressable
              key={tab.key}
              onPress={() => navigateToPath(tab)}
              style={styles.tabItem}
              accessibilityRole="button"
              accessibilityLabel={tab.label}
            >
              <Ionicons
                name={isActive ? tab.activeIcon : tab.icon}
                size={21}
                color={isActive ? "#10B981" : "#94A3B8"}
              />
              <Text
                numberOfLines={1}
                style={[styles.tabLabel, isActive && styles.tabLabelActive]}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <MobileAppShell />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#070D19",
  },
  progressTrack: {
    height: 3,
    width: "100%",
    backgroundColor: "#0F172A",
  },
  progressFill: {
    height: 3,
    backgroundColor: "#10B981",
  },
  webviewContainer: {
    flex: 1,
    backgroundColor: "#070D19",
  },
  webview: {
    flex: 1,
    backgroundColor: "#070D19",
  },
  loaderOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "#070D19",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 20,
  },
  loaderStage: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
  },
  ringWrapper: {
    width: 120,
    height: 120,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 22,
  },
  ringTrack: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2.5,
    borderColor: "rgba(148, 163, 184, 0.16)",
  },
  ringSpinner: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderTopColor: "#10B981",
    borderRightColor: "#22D3EE",
    borderBottomColor: "transparent",
    borderLeftColor: "transparent",
  },
  logoCard: {
    width: 82,
    height: 82,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    padding: 8,
    overflow: "hidden",
    shadowColor: "#10B981",
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 6,
  },
  logoImage: {
    width: "100%",
    height: "100%",
    borderRadius: 14,
  },
  loaderBrand: {
    color: "#F8FAFC",
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 2.2,
    textAlign: "center",
  },
  loaderSubtext: {
    color: "#94A3B8",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 6,
    marginBottom: 14,
  },
  loaderBarTrack: {
    width: 150,
    height: 3,
    borderRadius: 999,
    backgroundColor: "rgba(148, 163, 184, 0.18)",
    overflow: "hidden",
  },
  loaderBarFill: {
    width: 68,
    height: 3,
    borderRadius: 999,
    backgroundColor: "#10B981",
  },
  centerOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "#070D19",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
    gap: 12,
    zIndex: 30,
  },
  errorIconWrap: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: "rgba(16, 185, 129, 0.12)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  errorTitle: {
    color: "#F8FAFC",
    fontSize: 19,
    fontWeight: "800",
    textAlign: "center",
  },
  errorDesc: {
    color: "#94A3B8",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  retryBtn: {
    marginTop: 10,
    backgroundColor: "#10B981",
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  retryBtnText: {
    color: "#04121E",
    fontSize: 14,
    fontWeight: "800",
  },
  tabBar: {
    height: 62,
    backgroundColor: "#0B1222",
    borderTopWidth: 1,
    borderTopColor: "#1E293B",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: 4,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 6,
    gap: 3,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: "#94A3B8",
  },
  tabLabelActive: {
    color: "#10B981",
    fontWeight: "800",
  },
});
