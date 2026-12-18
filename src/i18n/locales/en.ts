export default {
  "app.name": "TelaWatch",

  "tabs.home": "Home",
  "tabs.watchlist": "Watchlist",
  "tabs.schedule": "Schedule",
  "tabs.profile": "Profile",

  "home.title": "Home",
  "home.searchPlaceholder": "Search movies & TV shows...",
  "home.notifications": "Notifications",
  "home.featured": "Featured",
  "home.popularThisWeek": "Popular this week",
  "home.nextSession": "Next session {time}",
  "home.noResults": 'No results for "{query}"',
  "home.filters.all": "All",
  "home.filters.movies": "Movies",
  "home.filters.tv": "TV Shows",
  "home.error": "Something went wrong. Check your connection and try again.",
  "home.errorApiKey": "Missing TMDB API key.",
  "home.errorUnauthorized": "Invalid TMDB API key.",
  "watchlist.title": "Watchlist",
  "schedule.title": "Schedule",
  "profile.title": "Profile",
  "profile.settings": "Settings",
  "profile.stats.watched": "Watched",
  "profile.stats.watchlist": "Watchlist",
  "profile.stats.following": "Following",
  "profile.stats.followers": "Followers",
  "profile.favorites": "Your favorites",
  "profile.edit": "Edit",
  "profile.done": "Done",
  "profile.favoritesEmpty": "No favorites yet",
  "profile.removeFavorite": "Remove {title}",
  "profile.tmdbAttribution":
    "This product uses the TMDB API but is not endorsed or certified by TMDB.",

  "settings.title": "Settings",

  "auth.google": "Sign in with Google",
  "auth.signOut": "Sign out",
  "auth.gate.title": "Sign in to continue",
  "auth.gate.message":
    "Sign in to keep your watchlist and schedule in sync across devices.",
  "auth.gate.continueSignedOut": "Continue signed out",
  "auth.errors.notConfigured": "Google Sign-In is not configured.",
  "auth.errors.googleDisabled":
    "Google Sign-In is disabled. Enable it in the Firebase console.",
  "auth.errors.network": "Network error. Check your connection and try again.",
  "auth.errors.generic": "Something went wrong. Please try again.",

  "common.comingSoon": "Coming soon",
  "common.retry": "Retry",
} as const;
