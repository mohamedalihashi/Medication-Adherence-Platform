import 'package:flutter/foundation.dart';
import '../models/user.dart';
import '../services/auth_service.dart';

enum AuthStatus { unknown, authenticated, unauthenticated }

class AuthProvider extends ChangeNotifier {
  final AuthService _service = AuthService();

  AuthStatus _status = AuthStatus.unknown;
  User? _user;
  bool _loading = false;

  AuthStatus get status => _status;
  User? get user => _user;
  bool get loading => _loading;

  Future<void> bootstrap() async {
    try {
      final user = await _service.currentUser();
      _user = user;
      _status = user != null ? AuthStatus.authenticated : AuthStatus.unauthenticated;
    } catch (_) {
      await _service.logout();
      _status = AuthStatus.unauthenticated;
    }
    notifyListeners();
  }

  Future<void> login(String email, String password) async {
    _setLoading(true);
    try {
      _user = await _service.login(email, password);
      _status = AuthStatus.authenticated;
    } finally {
      _setLoading(false);
    }
  }

  Future<void> register(Map<String, dynamic> payload) async {
    _setLoading(true);
    try {
      _user = await _service.register(payload);
      _status = AuthStatus.authenticated;
    } finally {
      _setLoading(false);
    }
  }

  Future<void> logout() async {
    await _service.logout();
    _user = null;
    _status = AuthStatus.unauthenticated;
    notifyListeners();
  }

  Future<void> updateProfile(Map<String, dynamic> body) async {
    _setLoading(true);
    try {
      _user = await _service.updateProfile(body);
      notifyListeners();
    } finally {
      _setLoading(false);
    }
  }

  Future<void> changePassword(String current, String next) async {
    _setLoading(true);
    try {
      await _service.changePassword(current, next);
    } finally {
      _setLoading(false);
    }
  }

  void _setLoading(bool value) {
    _loading = value;
    notifyListeners();
  }
}
