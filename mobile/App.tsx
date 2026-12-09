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
import { WebView, type WebViewMessageEvent, type WebViewNavigation } from "react-native-webview";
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

type TabKey = "home" | "courses" | "mentors" | "jobs";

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
];

interface ThemePalette {
  rootBg: string;
  surfaceBg: string;
  tabBarBg: string;
  tabBarBorder: string;
  tabActiveBg: string;
  tabActiveTint: string;
  tabInactiveTint: string;
  progressTrack: string;
  progressFill: string;
  loaderTitle: string;
  loaderSub: string;
  ringTrack: string;
  cardShadow: string;
  errorTitle: string;
  errorDesc: string;
  buttonBg: string;
  buttonText: string;
}

const LIGHT_THEME: ThemePalette = {
  rootBg: "#F8FAFC",
  surfaceBg: "#FFFFFF",
  tabBarBg: "#FFFFFF",
  tabBarBorder: "#E2E8F0",
  tabActiveBg: "rgba(13, 148, 136, 0.12)",
  tabActiveTint: "#0D9488",
  tabInactiveTint: "#64748B",
  progressTrack: "#E2E8F0",
  progressFill: "#0D9488",
  loaderTitle: "#0F172A",
  loaderSub: "#475569",
  ringTrack: "rgba(15, 23, 42, 0.08)",
  cardShadow: "#0D9488",
  errorTitle: "#0F172A",
  errorDesc: "#475569",
  buttonBg: "#0D9488",
  buttonText: "#FFFFFF",
};

const DARK_THEME: ThemePalette = {
  rootBg: "#070B14",
  surfaceBg: "#0E1525",
  tabBarBg: "#0B1220",
  tabBarBorder: "rgba(148, 163, 184, 0.16)",
  tabActiveBg: "rgba(34, 211, 238, 0.14)",
  tabActiveTint: "#22D3EE",
  tabInactiveTint: "#94A3B8",
  progressTrack: "#151F33",
  progressFill: "#22D3EE",
  loaderTitle: "#F8FAFC",
  loaderSub: "#94A3B8",
  ringTrack: "rgba(148, 163, 184, 0.16)",
  cardShadow: "#22D3EE",
  errorTitle: "#F8FAFC",
  errorDesc: "#94A3B8",
  buttonBg: "#22D3EE",
  buttonText: "#04121E",
};

const BRIDGE_BEFORE_LOAD = `
(function() {
  try {
    var saved = localStorage.getItem("app_theme");
    var isDark = saved === "dark";
    if (window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: "THEME_CHANGE", isDark: isDark }));
    }
  } catch (e) {}
  true;
})();
`;

const BRIDGE_AFTER_LOAD = `
(function() {
  if (window.__itcRnBridgeInstalled) {
    try {
      var isDarkNow = document.documentElement.classList.contains("dark") || localStorage.getItem("app_theme") === "dark";
      window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify({ type: "THEME_CHANGE", isDark: isDarkNow }));
    } catch (e) {}
    return true;
  }
  window.__itcRnBridgeInstalled = true;

  function postTheme() {
    try {
      var isDark = document.documentElement.classList.contains("dark") || localStorage.getItem("app_theme") === "dark";
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: "THEME_CHANGE", isDark: isDark }));
      }
    } catch (e) {}
  }

  postTheme();
  try {
    if (window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: "APP_READY" }));
    }
  } catch (e) {}

  try {
    var observer = new MutationObserver(function() { postTheme(); });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  } catch (e) {}

  window.addEventListener("storage", postTheme);

  // Prevent context menu on logo & detect 700ms long-press on header logo to open Admin
  var holdTimer = null;
  var startX = 0;
  var startY = 0;
  var longPressed = false;

  function findLogoLink(target) {
    if (!target || !target.closest) return null;
    var headerLogo = target.closest('header a[href="/"]');
    if (headerLogo) return headerLogo;
    return null;
  }

  function applyNoCallout() {
    try {
      var logos = document.querySelectorAll('header a[href="/"], header a[href="/"] img');
      for (var i = 0; i < logos.length; i++) {
        logos[i].style.webkitTouchCallout = "none";
        logos[i].style.webkitUserSelect = "none";
        logos[i].style.userSelect = "none";
      }
    } catch (e) {}
  }
  applyNoCallout();

  document.addEventListener("touchstart", function(ev) {
    var logoEl = findLogoLink(ev.target);
    if (!logoEl) return;
    applyNoCallout();
    var touch = ev.touches && ev.touches[0];
    startX = touch ? touch.clientX : 0;
    startY = touch ? touch.clientY : 0;
    longPressed = false;
    clearTimeout(holdTimer);
    holdTimer = setTimeout(function() {
      longPressed = true;
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: "OPEN_ADMIN" }));
      }
    }, 700);
  }, { passive: true });

  document.addEventListener("touchmove", function(ev) {
    if (!holdTimer) return;
    var touch = ev.touches && ev.touches[0];
    if (!touch) return;
    if (Math.abs(touch.clientX - startX) > 12 || Math.abs(touch.clientY - startY) > 12) {
      clearTimeout(holdTimer);
      holdTimer = null;
    }
  }, { passive: true });

  document.addEventListener("touchend", function() {
    clearTimeout(holdTimer);
    holdTimer = null;
  }, { passive: true });

  document.addEventListener("touchcancel", function() {
    clearTimeout(holdTimer);
    holdTimer = null;
  }, { passive: true });

  document.addEventListener("click", function(ev) {
    if (longPressed && findLogoLink(ev.target)) {
      ev.preventDefault();
      ev.stopPropagation();
      longPressed = false;
    }
  }, true);

  document.addEventListener("contextmenu", function(ev) {
    if (findLogoLink(ev.target)) {
      ev.preventDefault();
    }
  }, true);

  true;
})();
`;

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

function getTabForUrl(rawUrl: string): TabKey | null {
  try {
    const { pathname } = new URL(rawUrl);
    if (pathname.startsWith("/admin")) return null;
    if (pathname.startsWith("/jobs")) return "jobs";
    if (pathname.startsWith("/mentors")) return "mentors";
    if (pathname.startsWith("/courses")) return "courses";
    if (pathname === "/") return "home";
    return null;
  } catch {
    return "home";
  }
}

function openExternalUrlSafely(rawUrl: string): void {
  if (!rawUrl) return;
  const lower = rawUrl.toLowerCase();
  if (lower.startsWith("javascript:") || lower.startsWith("file:")) {
    return;
  }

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
  theme: ThemePalette;
}

function BrandedLoader({ visible, theme }: BrandedLoaderProps) {
  const [rendered, setRendered] = useState(visible);
  const fadeAnim = useRef(new Animated.Value(visible ? 1 : 0)).current;
  const spinAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const barAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const spinLoop = Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 1200,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.06,
          duration: 850,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 850,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    const barLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(barAnim, {
          toValue: 1,
          duration: 1050,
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
        duration: 160,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 340,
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
      style={[
        styles.loaderOverlay,
        { backgroundColor: theme.rootBg, opacity: fadeAnim },
      ]}
    >
      <View style={styles.loaderStage}>
        <Animated.View style={[styles.ringWrapper, { transform: [{ scale: pulseAnim }] }]}>
          <Animated.View
            style={{
              position: "absolute",
              top: -12,
              left: -18,
              opacity: 0.72,
              transform: [{ rotate: spin }],
            }}
          >
            <Ionicons name="snow-outline" size={16} color={theme.tabActiveTint} />
          </Animated.View>
          <Animated.View
            style={{
              position: "absolute",
              top: 6,
              right: -22,
              opacity: 0.65,
              transform: [{ rotate: spin }],
            }}
          >
            <Ionicons name="snow-outline" size={13} color="#38BDF8" />
          </Animated.View>
          <Animated.View
            style={{
              position: "absolute",
              bottom: -6,
              left: -16,
              opacity: 0.55,
              transform: [{ rotate: spin }],
            }}
          >
            <Ionicons name="snow-outline" size={12} color="#38BDF8" />
          </Animated.View>
          <Animated.View
            style={{
              position: "absolute",
              bottom: 4,
              right: -18,
              opacity: 0.7,
              transform: [{ rotate: spin }],
            }}
          >
            <Ionicons name="snow-outline" size={15} color={theme.progressFill} />
          </Animated.View>
          <View style={[styles.ringTrack, { borderColor: theme.ringTrack }]} />
          <Animated.View
            style={[
              styles.ringSpinner,
              {
                borderTopColor: theme.progressFill,
                borderRightColor: theme.tabActiveTint,
                transform: [{ rotate: spin }],
              },
            ]}
          />
          <View
            style={[
              styles.logoCard,
              {
                shadowColor: theme.cardShadow,
                borderColor: theme.ringTrack,
              },
            ]}
          >
            <Image
              source={require("./assets/icon.png")}
              style={styles.logoImage}
              resizeMode="cover"
            />
          </View>
        </Animated.View>

        <Text style={[styles.loaderBrand, { color: theme.loaderTitle }]}>
          IT CENTER SURXONDARYO
        </Text>
        <Text style={[styles.loaderSubtext, { color: theme.loaderSub }]}>
          Yangi yil • Taʼlim va Karyera Portali
        </Text>

        <View style={[styles.loaderBarTrack, { backgroundColor: theme.ringTrack }]}>
          <Animated.View
            style={[
              styles.loaderBarFill,
              {
                backgroundColor: theme.progressFill,
                transform: [{ translateX: barTranslate }],
              },
            ]}
          />
        </View>
      </View>
    </Animated.View>
  );
}

interface AnimatedTabItemProps {
  tab: NavTab;
  isActive: boolean;
  theme: ThemePalette;
  onPress: () => void;
}

function AnimatedTabItem({ tab, isActive, theme, onPress }: AnimatedTabItemProps) {
  const scaleAnim = useRef(new Animated.Value(isActive ? 1.06 : 1)).current;
  const pillOpacity = useRef(new Animated.Value(isActive ? 1 : 0)).current;
  const pressScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: isActive ? 1.08 : 1,
        friction: 7,
        tension: 120,
        useNativeDriver: true,
      }),
      Animated.timing(pillOpacity, {
        toValue: isActive ? 1 : 0,
        duration: 200,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start();
  }, [isActive, scaleAnim, pillOpacity]);

  const handlePressIn = () => {
    Animated.spring(pressScale, {
      toValue: 0.92,
      friction: 8,
      tension: 180,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(pressScale, {
      toValue: 1,
      friction: 6,
      tension: 150,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={styles.tabItem}
      accessibilityRole="button"
      accessibilityLabel={tab.label}
    >
      <Animated.View style={[styles.tabContentWrap, { transform: [{ scale: pressScale }] }]}>
        <Animated.View
          style={[
            styles.tabPill,
            {
              backgroundColor: theme.tabActiveBg,
              opacity: pillOpacity,
            },
          ]}
        />
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <Ionicons
            name={isActive ? tab.activeIcon : tab.icon}
            size={21}
            color={isActive ? theme.tabActiveTint : theme.tabInactiveTint}
          />
        </Animated.View>
        <Text
          numberOfLines={1}
          style={[
            styles.tabLabel,
            {
              color: isActive ? theme.tabActiveTint : theme.tabInactiveTint,
              fontWeight: isActive ? "800" : "600",
            },
          ]}
        >
          {tab.label}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

function MobileAppShell() {
  const webViewRef = useRef<WebView<{}>>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey | null>("home");
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(true);
  const [initialLoading, setInitialLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [isDark, setIsDark] = useState(false);

  const shellFade = useRef(new Animated.Value(0)).current;
  const tabBarSlide = useRef(new Animated.Value(20)).current;

  const theme = isDark ? DARK_THEME : LIGHT_THEME;

  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});
    Animated.parallel([
      Animated.timing(shellFade, {
        toValue: 1,
        duration: 320,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(tabBarSlide, {
        toValue: 0,
        friction: 8,
        tension: 90,
        useNativeDriver: true,
      }),
    ]).start();
  }, [shellFade, tabBarSlide]);

  useEffect(() => {
    if (!initialLoading) return;
    const timer = setTimeout(() => {
      setInitialLoading(false);
    }, 3500);
    return () => clearTimeout(timer);
  }, [initialLoading]);

  const navigateToUrl = useCallback(
    (path: string, tabKey: TabKey | null) => {
      setActiveTab(tabKey);
      const target = `${BASE_URL}${path}`;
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
        navigateToUrl("/", "home");
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [canGoBack, activeTab, navigateToUrl]);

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

  const handleWebMessage = useCallback(
    (event: WebViewMessageEvent) => {
      try {
        const msg = JSON.parse(event.nativeEvent.data);
        if (msg?.type === "THEME_CHANGE" && typeof msg.isDark === "boolean") {
          setIsDark(msg.isDark);
        } else if (msg?.type === "APP_READY") {
          setInitialLoading(false);
        } else if (msg?.type === "OPEN_ADMIN") {
          navigateToUrl("/admin", null);
        }
      } catch {}
    },
    [navigateToUrl]
  );

  const handleRetry = useCallback(() => {
    setHasError(false);
    setLoading(true);
    setInitialLoading(true);
    webViewRef.current?.reload();
  }, []);

  return (
    <SafeAreaView
      style={[styles.root, { backgroundColor: theme.rootBg }]}
      edges={["top", "bottom"]}
    >
      <StatusBar style={isDark ? "light" : "dark"} />

      {/* Top thin loading progress bar for navigation */}
      {!initialLoading && loading && progress > 0 && progress < 1 && (
        <View style={[styles.progressTrack, { backgroundColor: theme.progressTrack }]}>
          <View
            style={[
              styles.progressFill,
              {
                backgroundColor: theme.progressFill,
                width: `${Math.round(progress * 100)}%`,
              },
            ]}
          />
        </View>
      )}

      <Animated.View
        style={[
          styles.webviewContainer,
          { backgroundColor: theme.rootBg, opacity: shellFade },
        ]}
      >
        <WebView<{}>
          ref={webViewRef}
          source={{ uri: `${BASE_URL}/` }}
          style={[styles.webview, { backgroundColor: theme.rootBg }]}
          javaScriptEnabled
          domStorageEnabled
          sharedCookiesEnabled
          thirdPartyCookiesEnabled
          cacheEnabled
          cacheMode="LOAD_DEFAULT"
          overScrollMode="never"
          bounces={false}
          textZoom={100}
          pullToRefreshEnabled
          allowsBackForwardNavigationGestures
          allowsFullscreenVideo
          allowsInlineMediaPlayback
          mediaPlaybackRequiresUserAction={false}
          mixedContentMode="compatibility"
          setSupportMultipleWindows={false}
          originWhitelist={["https://*", "http://*", "about:*", "blob:*", "data:*"]}
          injectedJavaScriptBeforeContentLoaded={BRIDGE_BEFORE_LOAD}
          injectedJavaScript={BRIDGE_AFTER_LOAD}
          onMessage={handleWebMessage}
          onLoadStart={() => {
            setLoading(true);
            setHasError(false);
          }}
          onLoadProgress={({ nativeEvent }: WebViewProgressEvent) => {
            setProgress(nativeEvent.progress);
            if (nativeEvent.progress >= 0.78) {
              setInitialLoading(false);
            }
          }}
          onLoadEnd={() => {
            setLoading(false);
            setInitialLoading(false);
            webViewRef.current?.injectJavaScript(BRIDGE_AFTER_LOAD);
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
        <BrandedLoader visible={initialLoading && !hasError} theme={theme} />

        {/* Offline / Error State */}
        {hasError && (
          <View style={[styles.centerOverlay, { backgroundColor: theme.rootBg }]}>
            <View style={[styles.errorIconWrap, { backgroundColor: theme.tabActiveBg }]}>
              <Ionicons
                name="cloud-offline-outline"
                size={42}
                color={theme.tabActiveTint}
              />
            </View>
            <Text style={[styles.errorTitle, { color: theme.errorTitle }]}>
              Server bilan ulanib boʼlmadi
            </Text>
            <Text style={[styles.errorDesc, { color: theme.errorDesc }]}>
              Internet aloqangizni tekşiring va qayta urinib koʼring.
            </Text>
            <Pressable
              style={[styles.retryBtn, { backgroundColor: theme.buttonBg }]}
              onPress={handleRetry}
            >
              <Ionicons name="refresh" size={18} color={theme.buttonText} />
              <Text style={[styles.retryBtnText, { color: theme.buttonText }]}>
                Qayta yuklaş
              </Text>
            </Pressable>
          </View>
        )}
      </Animated.View>

      {/* Modern Adaptive Bottom Navigation Bar (without Admin tab; Admin opens via logo long-press) */}
      <Animated.View
        style={[
          styles.tabBar,
          {
            backgroundColor: theme.tabBarBg,
            borderTopColor: theme.tabBarBorder,
            transform: [{ translateY: tabBarSlide }],
          },
        ]}
      >
        {TABS.map((tab) => (
          <AnimatedTabItem
            key={tab.key}
            tab={tab}
            isActive={activeTab === tab.key}
            theme={theme}
            onPress={() => navigateToUrl(tab.path, tab.key)}
          />
        ))}
      </Animated.View>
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
  },
  progressTrack: {
    height: 3,
    width: "100%",
  },
  progressFill: {
    height: 3,
  },
  webviewContainer: {
    flex: 1,
  },
  webview: {
    flex: 1,
  },
  loaderOverlay: {
    ...StyleSheet.absoluteFill,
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
  },
  ringSpinner: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderBottomColor: "transparent",
    borderLeftColor: "transparent",
  },
  logoCard: {
    width: 84,
    height: 84,
    borderRadius: 24,
    backgroundColor: "#07101E",
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    padding: 0,
    overflow: "hidden",
    shadowOpacity: 0.28,
    shadowRadius: 16,
    elevation: 8,
  },
  logoImage: {
    width: "100%",
    height: "100%",
    borderRadius: 22,
  },
  loaderBrand: {
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 2.2,
    textAlign: "center",
  },
  loaderSubtext: {
    fontSize: 12,
    fontWeight: "600",
    marginTop: 6,
    marginBottom: 14,
  },
  loaderBarTrack: {
    width: 150,
    height: 3,
    borderRadius: 999,
    overflow: "hidden",
  },
  loaderBarFill: {
    width: 68,
    height: 3,
    borderRadius: 999,
  },
  centerOverlay: {
    ...StyleSheet.absoluteFill,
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
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  errorTitle: {
    fontSize: 19,
    fontWeight: "800",
    textAlign: "center",
  },
  errorDesc: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  retryBtn: {
    marginTop: 10,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  retryBtnText: {
    fontSize: 14,
    fontWeight: "800",
  },
  tabBar: {
    height: 66,
    borderTopWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: 8,
    paddingBottom: 4,
    shadowColor: "#000000",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: -2 },
    elevation: 10,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
  },
  tabContentWrap: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    position: "relative",
    gap: 3,
  },
  tabPill: {
    ...StyleSheet.absoluteFill,
    borderRadius: 16,
  },
  tabLabel: {
    fontSize: 11,
  },
});
