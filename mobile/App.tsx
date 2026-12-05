import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  BackHandler,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { WebView, type WebViewNavigation } from "react-native-webview";
import type {
  ShouldStartLoadRequest,
  WebViewHttpErrorEvent,
  WebViewOpenWindowEvent,
  WebViewProgressEvent,
} from "react-native-webview/lib/WebViewTypes";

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

function MobileAppShell() {
  const webViewRef = useRef<WebView<{}>>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>("home");
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    if (Platform.OS !== "android") return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (canGoBack && webViewRef.current) {
        webViewRef.current.goBack();
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [canGoBack]);

  const navigateToPath = useCallback((tab: NavTab) => {
    setHasError(false);
    setActiveTab(tab.key);
    const target = `${BASE_URL}${tab.path}`;
    webViewRef.current?.injectJavaScript(
      `window.location.href = ${JSON.stringify(target)}; true;`
    );
  }, []);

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
    if (isInternalUrl(url)) {
      return true;
    }
    Linking.openURL(url).catch(() => {});
    return false;
  }, []);

  const handleRetry = useCallback(() => {
    setHasError(false);
    setLoading(true);
    webViewRef.current?.reload();
  }, []);

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <StatusBar style="light" />

      {/* Top thin loading progress bar */}
      {loading && progress > 0 && progress < 1 && (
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
          setSupportMultipleWindows={false}
          originWhitelist={["*"]}
          onLoadStart={() => {
            setLoading(true);
            setHasError(false);
          }}
          onLoadProgress={({ nativeEvent }: WebViewProgressEvent) =>
            setProgress(nativeEvent.progress)
          }
          onLoadEnd={() => setLoading(false)}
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
              Linking.openURL(targetUrl).catch(() => {});
            }
          }}
          onError={() => {
            setLoading(false);
            setHasError(true);
          }}
          onHttpError={({ nativeEvent }: WebViewHttpErrorEvent) => {
            if (nativeEvent.statusCode >= 500) {
              setHasError(true);
            }
          }}
          renderLoading={() => (
            <View style={styles.centerOverlay}>
              <ActivityIndicator size="large" color="#00B8AD" />
              <Text style={styles.loadingText}>IT Center Surxondaryo yuklanmoqda...</Text>
            </View>
          )}
          startInLoadingState
        />

        {hasError && (
          <View style={styles.centerOverlay}>
            <Ionicons name="cloud-offline-outline" size={52} color="#22D3EE" />
            <Text style={styles.errorTitle}>Server bilan ulanib bölmadi</Text>
            <Text style={styles.errorDesc}>
              Internet aloqangizni tekşiring va qayta urinib köring.
            </Text>
            <Pressable style={styles.retryBtn} onPress={handleRetry}>
              <Ionicons name="refresh" size={18} color="#04121E" />
              <Text style={styles.retryBtnText}>Qayta yuklaş</Text>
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
                color={isActive ? "#22D3EE" : "#94A3B8"}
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
    backgroundColor: "#00E0CD",
  },
  webviewContainer: {
    flex: 1,
    backgroundColor: "#070D19",
  },
  webview: {
    flex: 1,
    backgroundColor: "#070D19",
  },
  centerOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "#070D19",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
    gap: 12,
  },
  loadingText: {
    color: "#CBD5E1",
    fontSize: 14,
    fontWeight: "600",
    marginTop: 6,
  },
  errorTitle: {
    color: "#F8FAFC",
    fontSize: 19,
    fontWeight: "800",
    textAlign: "center",
    marginTop: 6,
  },
  errorDesc: {
    color: "#94A3B8",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  retryBtn: {
    marginTop: 10,
    backgroundColor: "#22D3EE",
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
    height: 60,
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
    color: "#22D3EE",
    fontWeight: "800",
  },
});
