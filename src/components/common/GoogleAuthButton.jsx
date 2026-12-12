import React, { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

export default function GoogleAuthButton({ onGoogleToken, text, loading, role = "CANDIDATE" }) {
  const { t, i18n } = useTranslation();
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";
  const initializedRef = useRef(false);
  const googleBtnContainerRef = useRef(null);

  useEffect(() => {
    if (!clientId || typeof window === "undefined") return;

    // Load Google Identity Services script if not yet loaded
    const scriptId = "google-jssdk";
    if (!document.getElementById(scriptId)) {
      const script = document.createElement("script");
      script.id = scriptId;
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.onload = () => initGoogle();
      document.head.appendChild(script);
    } else {
      initGoogle();
    }

    function initGoogle() {
      if (window.google?.accounts?.id && !initializedRef.current) {
        try {
          window.google.accounts.id.initialize({
            client_id: clientId,
            callback: (response) => {
              if (response && response.credential) {
                onGoogleToken(response.credential, role);
              }
            },
            auto_select: false,
            cancel_on_tap_outside: true,
          });
          initializedRef.current = true;

          // Render official Google button if container exists
          if (googleBtnContainerRef.current) {
            window.google.accounts.id.renderButton(googleBtnContainerRef.current, {
              theme: "outline",
              size: "large",
              width: 380,
              text: "continue_with",
              shape: "rectangular",
              logo_alignment: "left",
              // ponytail: Google's button takes its language once, at render; a switch applies on the next visit to this page.
              locale: (i18n.resolvedLanguage || i18n.language || "vi").startsWith("en") ? "en" : "vi",
            });
          }
        } catch (e) {
          console.warn("Google Sign-In init warning:", e);
        }
      }
    }
  }, [clientId, onGoogleToken, role]);

  const handleGoogleClick = () => {
    if (loading) return;

    if (!clientId) {
      const token = prompt(
        t("google_auth_button_001", "Google OAuth2 Client ID chưa được cấu hình trong .env (VITE_GOOGLE_CLIENT_ID).\n\nNếu bạn có Google ID Token thử nghiệm (hoặc nhập 'dev-mock-google-token' để test debug BE), hãy dán vào đây:")
      );
      if (token && token.trim()) {
        onGoogleToken(token.trim(), role);
      }
      return;
    }

    // Try Google prompt
    if (window.google?.accounts?.id) {
      window.google.accounts.id.prompt((notification) => {
        if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
          console.log(
            "Google OneTap suppressed (reason: " +
              notification.getNotDisplayedReason() +
              "). Đang kích hoạt phương thức đăng nhập thay thế..."
          );
          // If One Tap is not displayed (e.g. origin 403 or cookies blocked), trigger OAuth popup flow
          triggerOAuthFallback();
        }
      });
    } else {
      triggerOAuthFallback();
    }
  };

  const triggerOAuthFallback = () => {
    // Open standard Google OAuth2 popup to get id_token
    const redirectUri = window.location.origin;
    const authUrl =
      `https://accounts.google.com/o/oauth2/v2/auth?` +
      `client_id=${encodeURIComponent(clientId)}&` +
      `redirect_uri=${encodeURIComponent(redirectUri)}&` +
      `response_type=id_token%20token&` +
      `scope=openid%20email%20profile&` +
      `nonce=${Date.now()}&` +
      `prompt=select_account`;

    const width = 500;
    const height = 600;
    const left = window.screenX + (window.outerWidth - width) / 2;
    const top = window.screenY + (window.outerHeight - height) / 2;

    const popup = window.open(
      authUrl,
      "google_oauth_popup",
      `width=${width},height=${height},left=${left},top=${top},toolbar=no,location=no,status=no,menubar=no`
    );

    // Listen for hash response from popup
    const checkHashInterval = setInterval(() => {
      try {
        if (!popup || popup.closed) {
          clearInterval(checkHashInterval);
          return;
        }

        if (popup.location && popup.location.origin === window.location.origin) {
          const hash = popup.location.hash;
          if (hash) {
            const params = new URLSearchParams(hash.substring(1));
            const idToken = params.get("id_token");
            if (idToken) {
              clearInterval(checkHashInterval);
              popup.close();
              onGoogleToken(idToken, role);
            }
          }
        }
      } catch (ignored) {
        // Cross-origin access during navigation is expected until redirected back
      }
    }, 500);
  };

  const displayText = text || t("login_with_google", "Đăng nhập bằng Google");

  return (
    <div className="w-full">
      <button
        type="button"
        onClick={handleGoogleClick}
        disabled={loading}
        className="w-full bg-white hover:bg-gray-50 active:bg-gray-100 text-gray-700 font-semibold text-sm py-3 px-4 rounded-xl border border-gray-300 shadow-sm transition-all duration-200 flex items-center justify-center gap-3 cursor-pointer disabled:opacity-50 hover:border-gray-400"
      >
        <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22c-.67-.63-1.19-1.39-1.66-2.63z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
          />
        </svg>
        <span>{displayText}</span>
      </button>

      {/* Container for Google GIS button */}
      <div ref={googleBtnContainerRef} className="hidden justify-center my-1" />
    </div>
  );
}
