import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/user.dart';
import '../utils/constants.dart';
import 'api_service.dart';

class AuthService {
  final ApiService _api = ApiService();

  Future<User> login(String email, String password) async {
    final res = await _api.post('/auth/login', {'email': email, 'password': password});
    return _persist(res['data']);
  }

  Future<User> register(Map<String, dynamic> payload) async {
    final res = await _api.post('/auth/register', {...payload, 'role': 'patient'});
    return _persist(res['data']);
  }

  Future<User?> currentUser() async {
    final prefs = await SharedPreferences.getInstance();
    final token = prefs.getString(StorageKeys.accessToken);
    if (token == null) return null;
    final res = await _api.get('/auth/me');
    final user = User.fromJson(res['data']);
    await prefs.setString(StorageKeys.user, jsonEncode(user.toJson()));
    return user;
  }

  Future<User> _persist(Map<String, dynamic> data) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(StorageKeys.accessToken, data['accessToken']);
    await prefs.setString(StorageKeys.refreshToken, data['refreshToken']);
    final user = User.fromJson(data['user']);
    await prefs.setString(StorageKeys.user, jsonEncode(user.toJson()));
    return user;
  }

  Future<void> logout() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.clear();
  }

  Future<User> updateProfile(Map<String, dynamic> body) async {
    final res = await _api.put('/auth/me', body);
    final user = User.fromJson(res['data']);
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(StorageKeys.user, jsonEncode(user.toJson()));
    return user;
  }

  Future<void> changePassword(String currentPassword, String newPassword) async {
    await _api.put('/auth/change-password', {
      'currentPassword': currentPassword,
      'newPassword': newPassword,
    });
  }

  Future<String?> token() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(StorageKeys.accessToken);
  }
}
