import 'package:flutter/foundation.dart' show defaultTargetPlatform, kIsWeb, TargetPlatform;

class AppConfig {
  static const int apiPort = 5001;

  static const String _apiBaseUrlEnv = String.fromEnvironment('API_BASE_URL');
  static const String _socketUrlEnv = String.fromEnvironment('SOCKET_URL');

  // Base URL of the backend REST API.
  // Android emulator: 10.0.2.2 maps to the host machine.
  // Web, Windows, iOS simulator: use localhost.
  static String get apiBaseUrl {
    if (_apiBaseUrlEnv.isNotEmpty) return _apiBaseUrlEnv;
    return 'http://$_defaultHost:$apiPort/api';
  }

  static String get socketUrl {
    if (_socketUrlEnv.isNotEmpty) return _socketUrlEnv;
    return 'http://$_defaultHost:$apiPort';
  }

  static String get _defaultHost {
    if (kIsWeb) return 'localhost';
    switch (defaultTargetPlatform) {
      case TargetPlatform.android:
        return '10.0.2.2';
      default:
        return 'localhost';
    }
  }
}

class StorageKeys {
  static const String accessToken = 'accessToken';
  static const String refreshToken = 'refreshToken';
  static const String user = 'user';
}

class AppRoutes {
  static const String splash = '/';
  static const String login = '/login';
  static const String register = '/register';
  static const String home = '/home';
  static const String medications = '/medications';
  static const String prescriptions = '/prescriptions';
  static const String refills = '/refills';
  static const String payments = '/payments';
  static const String appointments = '/appointments';
  static const String notifications = '/notifications';
  static const String profile = '/profile';
  static const String settings = '/settings';
  static const String editProfile = '/edit-profile';
  static const String doseSchedule = '/dose-schedule';
  static const String catalog = '/catalog';
}
